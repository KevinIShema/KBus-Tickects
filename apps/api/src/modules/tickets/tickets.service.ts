import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { VerifyTicketDto } from "./dto/verify-ticket.dto";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class TicketsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async findByRef(ticketCode: string, user: AuthUserPayload) {
    const ticket = await this.findTicketByCode(ticketCode);

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    this.assertTicketOperatorAccess(ticket.trip.operatorId, user);

    return ticket;
  }

  async verifyPublic(dto: VerifyTicketDto) {
    const ticket = await this.findTicketByCode(dto.ticketRef);

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    const validation = this.validateTicketState(ticket);

    if (!validation.valid) {
      return {
        valid: false,
        reason: validation.reason,
        ticketNumber: ticket.ticketNumber,
        status: ticket.status
      };
    }

    return {
      valid: true,
      reason: "Ticket exists and is currently valid",
      ticket: {
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        passengerCount: ticket.booking.passengerCount,
        route: {
          origin: ticket.trip.route.origin,
          destination: ticket.trip.route.destination,
          boardingPoint: ticket.trip.route.boardingPoint,
          dropoffPoint: ticket.trip.route.dropoffPoint
        },
        operator: {
          tradingName: ticket.trip.operator.tradingName
        },
        departureTime: ticket.trip.departureTime
      }
    };
  }

  async verifyDriver(dto: VerifyTicketDto, user: AuthUserPayload) {
    const ticket = await this.findTicketByCode(dto.ticketRef);

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    this.assertTicketOperatorAccess(ticket.trip.operatorId, user);

    const validation = this.validateTicketState(ticket);

    if (!validation.valid) {
      await this.prisma.ticketScan.create({
        data: {
          ticketId: ticket.id,
          scannedByUserId: user.sub,
          result: "INVALID",
          reason: validation.reason
        }
      });

      await this.audit.log({
        actorUserId: user.sub,
        action: "TICKET_DRIVER_VERIFY_INVALID",
        entityType: "Ticket",
        entityId: ticket.id,
        metadata: this.buildTicketAuditMetadata(ticket, user, {
          reason: validation.reason,
          ticketStatus: ticket.status,
          bookingStatus: ticket.booking.status
        })
      });

      return {
        valid: false,
        reason: validation.reason,
        ticketNumber: ticket.ticketNumber,
        status: ticket.status
      };
    }

    await this.prisma.ticketScan.create({
      data: {
        ticketId: ticket.id,
        scannedByUserId: user.sub,
        result: "VALID",
        reason: "Ticket verified by driver"
      }
    });

  await this.audit.log({
    actorUserId: user.sub,
    action: "TICKET_DRIVER_VERIFY_VALID",
    entityType: "Ticket",
    entityId: ticket.id,
    metadata: this.buildTicketAuditMetadata(ticket, user, {
      reason: "Ticket verified by driver",
      ticketStatus: ticket.status,
      bookingStatus: ticket.booking.status
    })
  });

    return {
      valid: true,
      reason: "Ticket is valid",
      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        passengerName: ticket.booking.passengerName,
        phoneNumber: ticket.booking.phoneNumber,
        passengerCount: ticket.booking.passengerCount,
        bookingNumber: ticket.booking.bookingNumber,
        route: {
          origin: ticket.trip.route.origin,
          destination: ticket.trip.route.destination,
          boardingPoint: ticket.trip.route.boardingPoint,
          dropoffPoint: ticket.trip.route.dropoffPoint
        },
        operator: {
          id: ticket.trip.operator.id,
          tradingName: ticket.trip.operator.tradingName
        },
        bus: {
          plateNumber: ticket.trip.bus.plateNumber,
          busType: ticket.trip.bus.busType
        },
        departureTime: ticket.trip.departureTime
      }
    };
  }

  async markUsed(dto: VerifyTicketDto, user: AuthUserPayload) {
    return this.prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findFirst({
        where: {
          OR: [{ ticketNumber: dto.ticketRef }, { ticketRef: dto.ticketRef }]
        },
        include: {
          booking: true,
          trip: true
        }
      });

      if (!ticket) {
        throw new NotFoundException("Ticket not found");
      }

      this.assertTicketOperatorAccess(ticket.trip.operatorId, user);

      if (ticket.status !== "VALID") {
        throw new BadRequestException(
          `Ticket cannot be used. Current status: ${ticket.status}`
        );
      }

      if (ticket.booking.status !== "CONFIRMED") {
        throw new BadRequestException(
          `Booking is not confirmed. Current status: ${ticket.booking.status}`
        );
      }

      const updatedTicket = await tx.ticket.update({
        where: {
          id: ticket.id
        },
        data: {
          status: "USED",
          usedAt: new Date()
        }
      });

      await tx.booking.update({
        where: {
          id: ticket.bookingId
        },
        data: {
          status: "USED"
        }
      });

      await tx.ticketScan.create({
        data: {
          ticketId: ticket.id,
          scannedByUserId: user.sub,
          result: "VALID",
          reason: "Ticket marked as used"
        }
      });

      await tx.auditLog.create({
        data: {
          actorUserId: user.sub,
          action: "TICKET_MARKED_USED",
          entityType: "Ticket",
          entityId: ticket.id,
          metadata: this.buildTicketAuditMetadata(ticket, user, {
            reason: "Passenger boarded",
            previousTicketStatus: ticket.status,
            newTicketStatus: "USED",
            previousBookingStatus: ticket.booking.status,
            newBookingStatus: "USED"
          })
        }
      });

      return {
        success: true,
        message: "Ticket marked as used. Passenger may board.",
        ticket: {
          id: updatedTicket.id,
          ticketNumber: updatedTicket.ticketNumber,
          status: updatedTicket.status,
          usedAt: updatedTicket.usedAt
        }
      };
    });
  }

  private findTicketByCode(ticketCode: string) {
    return this.prisma.ticket.findFirst({
      where: {
        OR: [{ ticketNumber: ticketCode }, { ticketRef: ticketCode }]
      },
      include: {
        booking: true,
        trip: {
          include: {
            operator: true,
            route: true,
            bus: true
          }
        },
        scans: {
          orderBy: {
            scannedAt: "desc"
          }
        }
      }
    });
  }

  private validateTicketState(ticket: {
    status: string;
    booking: {
      status: string;
    };
    trip: {
      departureTime: Date;
    };
  }) {
    const now = new Date();

    if (ticket.status !== "VALID") {
      return {
        valid: false,
        reason: `Ticket is ${ticket.status}`
      };
    }

    if (ticket.booking.status !== "CONFIRMED") {
      return {
        valid: false,
        reason: `Booking is ${ticket.booking.status}`
      };
    }

    const departureTime = new Date(ticket.trip.departureTime);
    const expiryTime = new Date(departureTime.getTime() + 24 * 60 * 60 * 1000);

    if (now > expiryTime) {
      return {
        valid: false,
        reason: "Ticket has expired"
      };
    }

    return {
      valid: true,
      reason: "Ticket is valid"
    };
  }

  private assertTicketOperatorAccess(operatorId: string, user: AuthUserPayload) {
    if (user.role === "PLATFORM_ADMIN") {
      return;
    }

    if (
      (user.role === "OPERATOR_ADMIN" || user.role === "DRIVER") &&
      user.operatorId === operatorId
    ) {
      return;
    }

    throw new ForbiddenException(
      "You cannot access a ticket that belongs to another operator"
    );
  }


  private buildTicketAuditMetadata(ticket: {
    id: string;
    ticketNumber: string | null;
    bookingId: string;
    tripId: string;
    trip: {
      operatorId: string;
    };
  }, user: AuthUserPayload, extra?: Record<string, unknown>) {
    return {
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      bookingId: ticket.bookingId,
      tripId: ticket.tripId,
      ticketOperatorId: ticket.trip.operatorId,
      activeUserOperatorId: user.operatorId ?? null,
      operatorAccessMatched: user.operatorId === ticket.trip.operatorId,
      driverUserId: user.sub,
      driverRole: user.role,
      ...extra
    };
  }
}
