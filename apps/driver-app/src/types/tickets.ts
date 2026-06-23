export type TicketBooking = {
  id: string;
  bookingNumber?: string | null;
  passengerName: string;
  phoneNumber: string;
  passengerCount: number;
  totalAmountRwf: number;
  status: string;
};

export type TicketTrip = {
  id: string;
  departureTime: string;
  operatorId: string;
  operatorName?: string | null;
  route?: {
    origin?: string | null;
    destination?: string | null;
    boardingPoint?: string | null;
    dropoffPoint?: string | null;
  };
  bus?: {
    plateNumber?: string | null;
    busType?: string | null;
  };
};

export type DriverTicket = {
  id: string;
  ticketNumber?: string | null;
  status: string;
  usedAt?: string | null;
  booking: TicketBooking;
  trip: TicketTrip;
};

export type DriverVerifyResponse = {
  valid: boolean;
  message: string;
  reason?: string;
  ticket?: DriverTicket;
};
