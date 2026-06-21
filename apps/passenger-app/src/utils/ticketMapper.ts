import type { CheckoutResponse, MyTicketBooking } from "../types/passenger";

export function bookingToCheckoutResponse(booking: MyTicketBooking): CheckoutResponse {
  if (!booking.ticket) {
    throw new Error("This booking does not have a ticket yet.");
  }

  return {
    booking: {
      id: booking.id,
      bookingNumber: booking.bookingNumber,
      passengerName: booking.passengerName,
      phoneNumber: booking.phoneNumber,
      passengerCount: booking.passengerCount,
      totalAmountRwf: booking.totalAmountRwf,
      status: booking.status
    },
    payment: booking.payment || undefined,
    ticket: {
      id: booking.ticket.id,
      ticketNumber: booking.ticket.ticketNumber,
      qrPayload: booking.ticket.qrPayload,
      status: booking.ticket.status
    },
    passengerReceipt: null,
    passengerTicket: {
      ticketNumber: booking.ticket.ticketNumber,
      bookingNumber: booking.bookingNumber,
      passengerName: booking.passengerName,
      phoneNumber: booking.phoneNumber,
      email: booking.email,
      passengerCount: booking.passengerCount,
      totalAmountRwf: booking.totalAmountRwf,
      qrPayload: booking.ticket.qrPayload,
      status: booking.ticket.status,
      route: {
        origin: booking.trip.route.origin,
        destination: booking.trip.route.destination,
        boardingPoint: booking.trip.route.boardingPoint,
        dropoffPoint: booking.trip.route.dropoffPoint
      },
      trip: {
        departureTime: booking.trip.departureTime,
        bookingClosesAt: booking.trip.bookingClosesAt,
        busPlateNumber: booking.trip.bus?.plateNumber,
        busType: booking.trip.bus?.busType
      },
      operator: {
        id: booking.trip.operator.id,
        tradingName: booking.trip.operator.tradingName,
        legalName: booking.trip.operator.legalName,
        phoneNumber: booking.trip.operator.phoneNumber
      },
      operatorReceipt: null,
      smsFallback: {
        phoneNumber: booking.phoneNumber,
        message: "Ticket available in My Tickets."
      }
    },
    message: "Ticket loaded from My Tickets."
  };
}
