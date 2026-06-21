import { create } from "zustand";
import {
  PassengerUser,
  CheckoutResponse,
  MyTicketBooking,
  TripSearchResult
} from "../types/passenger";

type PassengerStore = {
  passengerToken: string;
  passengerUser: PassengerUser | null;
  selectedTrip: TripSearchResult | null;
  activeSeatHold: any | null;
  checkoutResult: CheckoutResponse | null;
  myTickets: MyTicketBooking[];

  setPassengerToken: (token: string) => void;
  setPassengerUser: (user: PassengerUser | null) => void;
  setSelectedTrip: (trip: TripSearchResult | null) => void;
  setActiveSeatHold: (hold: any | null) => void;
  setCheckoutResult: (data: CheckoutResponse | null) => void;
  setMyTickets: (tickets: MyTicketBooking[]) => void;
  clearSession: () => void;
};

export const usePassengerStore = create<PassengerStore>((set) => ({
  passengerToken: "",
  passengerUser: null,
  selectedTrip: null,
  activeSeatHold: null,
  checkoutResult: null,
  myTickets: [],

  setPassengerToken: (token) => 
    set({ passengerToken: token }),

  setPassengerUser: (user) => 
    set({ passengerUser: user }),

  setSelectedTrip: (trip) => 
    set({ selectedTrip: trip }),

  setActiveSeatHold: (hold) => 
    set({ activeSeatHold: hold }),

  setCheckoutResult: (data) => 
    set({ checkoutResult: data }),

  setMyTickets: (tickets) => 
    set({ myTickets: tickets }),

  clearSession: () =>
    set({
      passengerToken: "",
      passengerUser: null,
      selectedTrip: null,
      activeSeatHold: null,
      checkoutResult: null,
      myTickets: [],
    }),
}));