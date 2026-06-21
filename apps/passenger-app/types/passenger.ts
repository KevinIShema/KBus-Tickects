export type AppStep =
  | "SEARCH"
  | "CHECKOUT"
  | "TICKET";

export type PassengerUser = {
  id: string;
  fullName?: string | null;
  phoneNumber: string;
  email?: string | null;
  role: string;
  isActive: boolean;
};

export type PassengerAuthResponse = {
  accessToken: string;
  user: PassengerUser;
};

export type TripSearchResult = {
  id: string;

  operator: {
    id: string;
    tradingName: string;
  };

  route: {
    origin: string;
    destination: string;
    boardingPoint: string;
    dropoffPoint: string;
  };

  departureTime: string;

  bookingClosesAt: string;

  priceRwf: number;

  capacity: number;

  availableSeats: number;

  status: string;

  canBook: boolean;
};

export type PassengerTicket = {
  ticketNumber?: string;

  bookingNumber?: string;

  passengerName: string;

  phoneNumber: string;

  email?: string;

  passengerCount: number;

  totalAmountRwf: number;

  qrPayload: string;

  status: string;
};

export type CheckoutResponse = {
  booking: any;

  payment?: any;

  ticket: any;

  passengerTicket?: PassengerTicket;

  passengerReceipt?: any;

  message: string;
};

export type MyTicketBooking = {
  id: string;

  bookingRef: string;

  bookingNumber?: string;

  passengerName: string;

  phoneNumber: string;

  totalAmountRwf: number;

  status: string;

  createdAt: string;

  ticket: any;

  trip: any;

  payment?: any;
};