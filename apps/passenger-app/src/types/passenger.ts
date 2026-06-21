export type TripSearchResult = {
  id: string;
  operator: {
    id: string;
    tradingName: string;
    legalName?: string | null;
    phoneNumber?: string | null;
  };
  route: {
    id?: string;
    origin: string;
    destination: string;
    boardingPoint: string;
    dropoffPoint: string;
    estimatedMinutes?: number | null;
  };
  bus: {
    id: string;
    plateNumber?: string | null;
    busType?: string | null;
    amenities: string[];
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
  ticketNumber?: string | null;
  bookingNumber?: string | null;
  passengerName: string;
  phoneNumber: string;
  email?: string | null;
  passengerCount: number;
  totalAmountRwf: number;
  qrPayload: string;
  status: string;
  route: {
    origin: string;
    destination: string;
    boardingPoint: string;
    dropoffPoint: string;
  };
  trip: {
    departureTime: string;
    bookingClosesAt: string;
    busPlateNumber?: string | null;
    busType?: string | null;
  };
  operator: {
    id: string;
    tradingName: string;
    legalName?: string | null;
    phoneNumber?: string | null;
  };
  operatorReceipt?: {
    receiptNumber: string;
    verificationCode: string;
    sellerName: string;
    sellerTin: string;
    amountRwf: number;
    taxCategory: string;
    ebmReceiptNumber?: string | null;
    ebmIssuedAt?: string | null;
  } | null;
  smsFallback: {
    phoneNumber: string;
    message: string;
  };
};

export type CheckoutResponse = {
  booking: {
    id: string;
    bookingNumber?: string | null;
    passengerName: string;
    phoneNumber: string;
    passengerCount: number;
    totalAmountRwf: number;
    status: string;
  };
  payment?: {
    id: string;
    provider: string;
    providerRef?: string | null;
    amountRwf: number;
    status: string;
  };
  ticket: {
    id: string;
    ticketNumber?: string | null;
    qrPayload: string;
    status: string;
  };
  passengerReceipt?: {
    invoiceNumber: string;
    verificationCode: string;
    sellerName: string;
    sellerTin: string;
    amountRwf: number;
    taxCategory: string;
    ebmReceiptNumber?: string | null;
    ebmIssuedAt?: string | null;
    officialReceiptNumber?: string;
    issuedAt?: string;
  } | null;
  passengerTicket?: PassengerTicket;
  message: string;
};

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

export type MyTicketBooking = {
  id: string;
  bookingRef: string;
  bookingNumber?: string | null;
  passengerName: string;
  phoneNumber: string;
  email?: string | null;
  passengerCount: number;
  totalAmountRwf: number;
  status: string;
  createdAt: string;
  ticket: {
    id: string;
    ticketRef: string;
    ticketNumber?: string | null;
    qrPayload: string;
    status: string;
    usedAt?: string | null;
  } | null;
  trip: {
    id: string;
    departureTime: string;
    bookingClosesAt: string;
    priceRwf: number;
    status: string;
    route: {
      origin: string;
      destination: string;
      boardingPoint: string;
      dropoffPoint: string;
    };
    bus: {
      plateNumber?: string | null;
      busType?: string | null;
    };
    operator: {
      id: string;
      tradingName: string;
      legalName?: string | null;
      phoneNumber?: string | null;
    };
  };
  payment?: {
    id: string;
    provider: string;
    providerRef?: string | null;
    amountRwf: number;
    status: string;
  } | null;
};

export type SeatHold = {
  id: string;
  tripId: string;
  phoneNumber: string;
  passengerCount: number;
  expiresAt: string;
  expiresInSeconds?: number;
};
