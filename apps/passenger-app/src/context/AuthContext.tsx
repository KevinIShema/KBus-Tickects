import * as SecureStore from "expo-secure-store";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/passengerApi";
import { PASSENGER_TOKEN_KEY, PASSENGER_USER_KEY } from "../constants/storage";
import type { MyTicketBooking, PassengerAuthResponse, PassengerUser } from "../types/passenger";

type RegisterPayload = {
  fullName: string;
  phoneNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type ProfilePayload = {
  fullName: string;
  phoneNumber: string;
  email: string;
};

type AuthContextValue = {
  restoring: boolean;
  passengerToken: string;
  passengerUser: PassengerUser | null;
  myTickets: MyTicketBooking[];
  login: (identifier: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  updateProfile: (payload: ProfilePayload) => Promise<void>;
  loadMyTickets: (tokenOverride?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [restoring, setRestoring] = useState(true);
  const [passengerToken, setPassengerToken] = useState("");
  const [passengerUser, setPassengerUser] = useState<PassengerUser | null>(null);
  const [myTickets, setMyTickets] = useState<MyTicketBooking[]>([]);

  async function savePassengerSession(accessToken: string, user: PassengerUser) {
    setPassengerToken(accessToken);
    setPassengerUser(user);

    await SecureStore.setItemAsync(PASSENGER_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(PASSENGER_USER_KEY, JSON.stringify(user));
  }

  async function clearPassengerSession() {
    await SecureStore.deleteItemAsync(PASSENGER_TOKEN_KEY);
    await SecureStore.deleteItemAsync(PASSENGER_USER_KEY);

    setPassengerToken("");
    setPassengerUser(null);
    setMyTickets([]);
  }

  async function loadMyTickets(tokenOverride = passengerToken) {
    if (!tokenOverride) return;

    const tickets = await apiRequest<MyTicketBooking[]>(
      "/api/passengers/me/tickets",
      undefined,
      tokenOverride
    );

    setMyTickets(tickets);
  }

  async function login(identifier: string, password: string) {
    const result = await apiRequest<PassengerAuthResponse>(
      "/api/passengers/login",
      {
        method: "POST",
        body: JSON.stringify({ identifier, password })
      }
    );

    await savePassengerSession(result.accessToken, result.user);
    await loadMyTickets(result.accessToken);
  }

  async function register(payload: RegisterPayload) {
    const result = await apiRequest<PassengerAuthResponse>(
      "/api/passengers/register",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }
    );

    await savePassengerSession(result.accessToken, result.user);
    await loadMyTickets(result.accessToken);
  }

  async function updateProfile(payload: ProfilePayload) {
    if (!passengerToken) return;

    const updatedUser = await apiRequest<PassengerUser>(
      "/api/passengers/me",
      {
        method: "PATCH",
        body: JSON.stringify(payload)
      },
      passengerToken
    );

    setPassengerUser(updatedUser);
    await SecureStore.setItemAsync(PASSENGER_USER_KEY, JSON.stringify(updatedUser));
  }

  async function restorePassengerSession() {
    try {
      const savedToken = await SecureStore.getItemAsync(PASSENGER_TOKEN_KEY);
      const savedUserJson = await SecureStore.getItemAsync(PASSENGER_USER_KEY);

      if (!savedToken || !savedUserJson) {
        return;
      }

      const currentUser = await apiRequest<PassengerUser>(
        "/api/passengers/me",
        undefined,
        savedToken
      );

      setPassengerToken(savedToken);
      setPassengerUser(currentUser);
      await loadMyTickets(savedToken);
    } catch {
      await clearPassengerSession();
    } finally {
      setRestoring(false);
    }
  }

  useEffect(() => {
    restorePassengerSession();
  }, []);

  const value = useMemo(
    () => ({
      restoring,
      passengerToken,
      passengerUser,
      myTickets,
      login,
      register,
      updateProfile,
      loadMyTickets,
      logout: clearPassengerSession
    }),
    [restoring, passengerToken, passengerUser, myTickets]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return value;
}
