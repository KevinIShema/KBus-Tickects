import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { VerifyTicketDto } from "./dto/verify-ticket.dto";

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByRef(ticketRef: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { ticketRef },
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

    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }

    return ticket;
  }

  async verify(dto: VerifyTicketDto) {
    const ticket = await this.findByRef(dto.ticketRef);

    const now = new Date();

    if (ticket.status !== "VALID") {
      return {
        valid: false,
        reason: `Ticket is ${ticket.status}`,
        ticketRef: ticket.ticketRef
      };
    }

    if (ticket.booking.status !== "CONFIRMED") {
      return {
        valid: false,
        reason: `Booking is ${ticket.booking.status}`,
        ticketRef: ticket.ticketRef
      };
    }

    const departureTime = new Date(ticket.trip.departureTime);
    const expiryTime = new Date(departureTime.getTime() + 24 * 60 * 60 * 1000);

    if (now > expiryTime) {
      return {
        valid: false,
        reason: "Ticket has expired",
        ticketRef: ticket.ticketRef
      };
    }

    return {
      valid: true,
      reason: "Ticket is valid",
      ticket: {
        id: ticket.id,
        ticketRef: ticket.ticketRef,
        status: ticket.status,
        passengerName: ticket.booking.passengerName,
        phoneNumber: ticket.booking.phoneNumber,
        passengerCount: ticket.booking.passengerCount,
        bookingRef: ticket.booking.bookingRef,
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
      const ticket = await tx.ticket.findUnique({
        where: {
          ticketRef: dto.ticketRef
        },
        include: {
          booking: true,
          trip: true
        }
      });

      if (!ticket) {
        throw new NotFoundException("Ticket not found");
      }

      if (user.role !== "PLATFORM_ADMIN") {
        if (!user.operatorId) {
          throw new ForbiddenException("Your account is not linked to an operator");
        }

        if (ticket.trip.operatorId !== user.operatorId) {
          throw new ForbiddenException(
            "You cannot board a ticket that belongs to another operator"
          );
        }
      }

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

      return {
        success: true,
        message: "Ticket marked as used. Passenger may board.",
        ticket: {
          id: updatedTicket.id,
          ticketRef: updatedTicket.ticketRef,
          status: updatedTicket.status,
          usedAt: updatedTicket.usedAt
        }
      };
    });
  }
}
