import type { NavigatorScreenParams } from "@react-navigation/native";
import type { CheckoutResponse, TripSearchResult } from "./passenger";

export type MainTabParamList = {
  Search: undefined;
  MyTickets: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Login: undefined;
  Register: undefined;

  ForgotPassword: undefined;
  VerifyResetOtp: {
    phoneNumber: string;
  };
  ResetPassword: {
    phoneNumber: string;
    code: string;
    resetToken?: string;
  };

  Checkout: {
    trip: TripSearchResult;
    passengerCount: number;
  };
  Ticket: {
    checkoutResult: CheckoutResponse;
    selectedTrip?: TripSearchResult | null;
    source?: "CHECKOUT" | "MY_TICKETS";
  };
};
