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
import { verifyTicketQrPayload } from "./ticket-qr";
import { FiscalDocumentType } from "@prisma/client";
import type { Prisma } from "@prisma/client";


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
      message: "Ticket is valid for boarding",
      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        usedAt: ticket.usedAt,
        booking: {
          id: ticket.booking.id,
          bookingNumber: ticket.booking.bookingNumber,
          passengerName: ticket.booking.passengerName,
          phoneNumber: ticket.booking.phoneNumber,
          passengerCount: ticket.booking.passengerCount,
          totalAmountRwf: ticket.booking.totalAmountRwf,
          status: ticket.booking.status
        },
        trip: {
          id: ticket.trip.id,
          departureTime: ticket.trip.departureTime,
          operatorId: ticket.trip.operatorId,
          operatorName:
            ticket.trip.operator?.tradingName || ticket.trip.operator?.legalName,
          route: {
            origin: ticket.trip.route?.origin,
            destination: ticket.trip.route?.destination,
            boardingPoint: ticket.trip.route?.boardingPoint,
            dropoffPoint: ticket.trip.route?.dropoffPoint
          },
          bus: {
            plateNumber: ticket.trip.bus?.plateNumber,
            busType: ticket.trip.bus?.busType
          }
        }
      }
    };
  }

  async markUsed(dto: VerifyTicketDto, user: AuthUserPayload) {
    return this.prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findFirst({
        where: this.buildTicketLookupWhere(dto.ticketRef),
        include: {
          booking: true,
          trip: {
            include: {
              operator: true,
              route: true,
              bus: true
            }
          }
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

  async getDriverStats(periodQuery: string | undefined, user: AuthUserPayload) {
    const period = this.normalizeDriverStatsPeriod(periodQuery);
    const { start, end } = this.getStatsPeriodRange(period);

    const where: Prisma.TicketScanWhereInput = {
      scannedByUserId: user.sub,
      reason: "Ticket marked as used",
      scannedAt: {
        gte: start,
        lt: end
      }
    };

    if (user.role !== "PLATFORM_ADMIN") {
      if (!user.operatorId) {
        throw new ForbiddenException("Your account is not linked to an operator.");
      }

      where.ticket = {
        trip: {
          operatorId: user.operatorId
        }
      };
    }

    const boardedScans = await this.prisma.ticketScan.findMany({
      where,
      orderBy: {
        scannedAt: "asc"
      },
      select: {
        scannedAt: true,
        ticket: {
          select: {
            id: true,
            tripId: true,
            booking: {
              select: {
                passengerCount: true
              }
            },
            trip: {
              select: {
                id: true,
                departureTime: true,
                route: {
                  select: {
                    origin: true,
                    destination: true,
                    boardingPoint: true,
                    dropoffPoint: true
                  }
                }
              }
            }
          }
        }
      }
    });

    const uniqueTicketIds = new Set<string>();
    const uniqueTripIds = new Set<string>();
    let boardedPassengers = 0;

    for (const scan of boardedScans) {
      if (!uniqueTicketIds.has(scan.ticket.id)) {
        uniqueTicketIds.add(scan.ticket.id);
        boardedPassengers += scan.ticket.booking.passengerCount;
      }

      uniqueTripIds.add(scan.ticket.tripId);
    }

    return {
      period,
      boardedTickets: uniqueTicketIds.size,
      boardedPassengers,
      trips: uniqueTripIds.size,
      breakdown: this.buildDriverStatsBreakdown(period, start, boardedScans),
      tripBreakdown: this.buildDriverTripBreakdown(boardedScans)
    };
  }

  private findTicketByCode(ticketCode: string) {
    return this.prisma.ticket.findFirst({
      where: this.buildTicketLookupWhere(ticketCode),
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

  private buildTicketLookupWhere(ticketCode: string): Prisma.TicketWhereInput {
    const cleanTicketCode = ticketCode.trim();

    if (cleanTicketCode.startsWith("KBUS1.")) {
      try {
        const qrPayload = verifyTicketQrPayload(cleanTicketCode);

        return {
          id: qrPayload.ticketId,
          bookingId: qrPayload.bookingId,
          tripId: qrPayload.tripId
        };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("TICKET_QR_SECRET")
        ) {
          throw error;
        }

        throw new BadRequestException("Invalid ticket QR code.");
      }
    }

    return {
      OR: [
        { ticketNumber: cleanTicketCode },
        { ticketRef: cleanTicketCode },
        { qrPayload: cleanTicketCode }
      ]
    };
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
      "This ticket does not belong to your operator."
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

  private normalizeDriverStatsPeriod(periodQuery: string | undefined) {
    const period = (periodQuery || "day").toLowerCase();

    if (period !== "day" && period !== "week") {
      throw new BadRequestException("Stats period must be either day or week");
    }

    return period as "day" | "week";
  }

  private getStatsPeriodRange(period: "day" | "week") {
    const todayStart = this.startOfDay(new Date());

    if (period === "day") {
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);

      return {
        start: todayStart,
        end: tomorrowStart
      };
    }

    const weekStart = new Date(todayStart);
    const dayOfWeek = weekStart.getDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    weekStart.setDate(weekStart.getDate() - daysSinceMonday);

    const nextWeekStart = new Date(weekStart);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);

    return {
      start: weekStart,
      end: nextWeekStart
    };
  }

  private buildDriverStatsBreakdown(
    period: "day" | "week",
    periodStart: Date,
    scans: Array<{
      scannedAt: Date;
      ticket: {
        id: string;
        tripId: string;
        booking: {
          passengerCount: number;
        };
        trip: {
          id: string;
          departureTime: Date;
          route: {
            origin: string | null;
            destination: string | null;
            boardingPoint: string | null;
            dropoffPoint: string | null;
          } | null;
        };
      };
    }>
  ) {
    if (period === "day") {
      const uniqueTicketIds = new Set<string>();
      const uniqueTripIds = new Set<string>();
      let boardedPassengers = 0;

      for (const scan of scans) {
        if (!uniqueTicketIds.has(scan.ticket.id)) {
          uniqueTicketIds.add(scan.ticket.id);
          boardedPassengers += scan.ticket.booking.passengerCount;
        }

        uniqueTripIds.add(scan.ticket.tripId);
      }

      return [
        {
          label: "Today",
          boardedTickets: uniqueTicketIds.size,
          boardedPassengers,
          trips: uniqueTripIds.size
        }
      ];
    }

    const todayStart = this.startOfDay(new Date());
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const breakdown: Array<{
      label: string;
      boardedTickets: number;
      boardedPassengers: number;
      trips: number;
    }> = [];

    const cursor = new Date(periodStart);

    while (cursor <= todayStart) {
      const dayStart = new Date(cursor);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const uniqueTicketIds = new Set<string>();
      const uniqueTripIds = new Set<string>();
      let boardedPassengers = 0;

      for (const scan of scans) {
        const scannedAt = new Date(scan.scannedAt);

        if (scannedAt >= dayStart && scannedAt < dayEnd) {
          if (!uniqueTicketIds.has(scan.ticket.id)) {
            uniqueTicketIds.add(scan.ticket.id);
            boardedPassengers += scan.ticket.booking.passengerCount;
          }

          uniqueTripIds.add(scan.ticket.tripId);
        }
      }

      breakdown.push({
        label: this.isSameCalendarDate(dayStart, todayStart)
          ? "Today"
          : dayLabels[dayStart.getDay()],
        boardedTickets: uniqueTicketIds.size,
        boardedPassengers,
        trips: uniqueTripIds.size
      });

      cursor.setDate(cursor.getDate() + 1);
    }

    return breakdown;
  }

  private buildDriverTripBreakdown(
    scans: Array<{
      scannedAt: Date;
      ticket: {
        id: string;
        tripId: string;
        booking: {
          passengerCount: number;
        };
        trip: {
          id: string;
          departureTime: Date;
          route: {
            origin: string | null;
            destination: string | null;
            boardingPoint: string | null;
            dropoffPoint: string | null;
          } | null;
        };
      };
    }>
  ) {
    const trips = new Map<
      string,
      {
        tripId: string;
        routeLabel: string;
        departureTime: Date;
        departureTimeLabel: string;
        boardedTickets: number;
        boardedPassengers: number;
        ticketIds: Set<string>;
      }
    >();

    for (const scan of scans) {
      const tripId = scan.ticket.tripId;
      const existing = trips.get(tripId);
      const trip =
        existing ||
        {
          tripId,
          routeLabel: this.buildTripRouteLabel(scan.ticket.trip.route),
          departureTime: scan.ticket.trip.departureTime,
          departureTimeLabel: this.formatTripDepartureTime(
            scan.ticket.trip.departureTime
          ),
          boardedTickets: 0,
          boardedPassengers: 0,
          ticketIds: new Set<string>()
        };

      if (!trip.ticketIds.has(scan.ticket.id)) {
        trip.ticketIds.add(scan.ticket.id);
        trip.boardedTickets += 1;
        trip.boardedPassengers += scan.ticket.booking.passengerCount;
      }

      trips.set(tripId, trip);
    }

    return Array.from(trips.values())
      .sort((first, second) => {
        return first.departureTime.getTime() - second.departureTime.getTime();
      })
      .map((trip) => ({
        tripId: trip.tripId,
        routeLabel: trip.routeLabel,
        departureTime: trip.departureTime,
        departureTimeLabel: trip.departureTimeLabel,
        label: `${trip.routeLabel} - ${trip.departureTimeLabel}`,
        boardedTickets: trip.boardedTickets,
        boardedPassengers: trip.boardedPassengers
      }));
  }

  private buildTripRouteLabel(route: {
    origin: string | null;
    destination: string | null;
    boardingPoint: string | null;
    dropoffPoint: string | null;
  } | null) {
    const origin = route?.origin || route?.boardingPoint || "Origin";
    const destination = route?.destination || route?.dropoffPoint || "Destination";

    return `${origin} → ${destination}`;
  }

  private formatTripDepartureTime(departureTime: Date) {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: process.env.APP_TIME_ZONE || "Africa/Kigali"
    }).format(departureTime);
  }

  private startOfDay(date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    return start;
  }

  private isSameCalendarDate(first: Date, second: Date) {
    return (
      first.getFullYear() === second.getFullYear() &&
      first.getMonth() === second.getMonth() &&
      first.getDate() === second.getDate()
    );
  }

  async lookupTicket(phoneNumber: string, ticketNumber: string) {
    if (!phoneNumber || !ticketNumber) {
      throw new BadRequestException("Phone number and ticket number are required");
    }

    const cleanTicketNumber = ticketNumber.replace(/\s+/g, "").trim();
    const cleanPhoneNumber = phoneNumber.trim();

    const ticket = await this.prisma.ticket.findFirst({
      where: {
        OR: [
          {
            ticketNumber: cleanTicketNumber
          },
          {
            ticketRef: cleanTicketNumber
          }
        ],
        booking: {
          phoneNumber: cleanPhoneNumber
        }
      },
      include: {
        booking: true,
        trip: {
          include: {
            operator: true,
            route: true,
            bus: true
          }
        }
      }
    });

    if (!ticket) {
      throw new NotFoundException("Ticket not found for this phone number");
    }

    const receipt = await this.prisma.fiscalDocument.findFirst({
      where: {
        bookingId: ticket.bookingId,
        documentType: FiscalDocumentType.OPERATOR_PASSENGER_RECEIPT
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const smsFallbackMessage = [
      `K-BUS Ticket ${ticket.ticketNumber}`,
      `Booking ${ticket.booking.bookingNumber}`,
      `${ticket.trip.route.origin} to ${ticket.trip.route.destination}`,
      `Departure: ${ticket.trip.departureTime.toISOString()}`,
      `Passengers: ${ticket.booking.passengerCount}`,
      `Amount: ${ticket.booking.totalAmountRwf} RWF`,
      "Show this ticket number to the driver if QR is unavailable."
    ].join("\n");

    return {
      passengerTicket: {
        ticketNumber: ticket.ticketNumber,
        bookingNumber: ticket.booking.bookingNumber,
        passengerName: ticket.booking.passengerName,
        phoneNumber: ticket.booking.phoneNumber,
        email: ticket.booking.email,
        passengerCount: ticket.booking.passengerCount,
        totalAmountRwf: ticket.booking.totalAmountRwf,
        qrPayload: ticket.qrPayload,
        status: ticket.status,
        route: {
          origin: ticket.trip.route.origin,
          destination: ticket.trip.route.destination,
          boardingPoint: ticket.trip.route.boardingPoint,
          dropoffPoint: ticket.trip.route.dropoffPoint
        },
        trip: {
          departureTime: ticket.trip.departureTime,
          bookingClosesAt: ticket.trip.bookingClosesAt,
          busPlateNumber: ticket.trip.bus.plateNumber,
          busType: ticket.trip.bus.busType
        },
        operator: {
          id: ticket.trip.operator.id,
          tradingName: ticket.trip.operator.tradingName,
          legalName: ticket.trip.operator.legalName,
          phoneNumber: ticket.trip.operator.phoneNumber
        },
        operatorReceipt: receipt
          ? {
              receiptNumber: receipt.mockInvoiceNumber,
              verificationCode: receipt.verificationCode,
              sellerName: receipt.sellerName,
              sellerTin: receipt.sellerTin,
              amountRwf: receipt.grossAmountRwf,
              ebmReceiptNumber: receipt?.officialReceiptNumber || receipt?.mockInvoiceNumber || null,
              ebmIssuedAt: receipt?.issuedAt || receipt?.createdAt || null,
              taxCategory: receipt.taxCategory
            }
          : null,
        smsFallback: {
          phoneNumber: ticket.booking.phoneNumber,
          message: smsFallbackMessage
        }
      },
      message: "Ticket found"
    };
  }
}
