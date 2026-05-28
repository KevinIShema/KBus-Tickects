"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  Button,
  EmptyText,
  Field,
  ListPanel,
  MetricCard,
  Panel,
  SelectField,
  TabButton
} from "../components/ui";

import { RWANDA_DISTRICTS } from "../constants/rwandaDistricts";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

const BOARDING_POINT_OPTIONS = [
  "Nyabugogo Bus Station",
  "Remera Bus Station",
  "Other / Custom"
];  

type AuthUser = {
  id: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber: string;
  role: string;
  operatorId?: string | null;
};

type Operator = {
  id: string;
  legalName: string;
  tradingName: string;
  tin: string;
  status: string;
};

type Bus = {
  id: string;
  operatorId: string;
  plateNumber: string;
  capacity: number;
  busType?: string | null;
  amenities: string[];
  isActive: boolean;
  createdAt: string;
};

type RouteItem = {
  id: string;
  operatorId: string;
  origin: string;
  destination: string;
  boardingPoint: string;
  dropoffPoint: string;
  estimatedMinutes?: number | null;
  basePriceRwf: number;
  createdAt: string;
};

type Trip = {
  id: string;
  operatorId: string;
  routeId: string;
  busId: string;
  departureTime: string;
  bookingClosesAt: string;
  priceRwf: number;
  capacity: number;
  reservedCount: number;
  confirmedCount: number;
  status: string;
  route: RouteItem;
  bus: Bus;
};

type DriverUser = {
  id: string;
  membershipId?: string;
  fullName?: string | null;
  phoneNumber: string;
  email?: string | null;
  role: string;
  operatorId?: string | null;
  isActive: boolean;
  userIsActive?: boolean;
  membershipIsActive?: boolean;
  mustChangePassword?: boolean;
  createdAt: string;
};

type SettlementResponse = {
  summary: {
    grossTicketSalesRwf: number;
    platformCommissionRwf: number;
    operatorPayoutRwf: number;
    passengerReceiptCount: number;
    platformInvoiceCount: number;
    fiscalDocumentCount: number;
  };
};

type DriverInvitation = {
  id: string;
  email: string;
  phoneNumber?: string | null;
  fullName?: string | null;
  role: string;
  status: string;
  expiresAt: string;
  acceptedAt?: string | null;
  createdAt: string;
};

type CreateDriverInvitationResponse = DriverInvitation & {
  inviteLink: string;
  message: string;
};

type OperatorTab = "OVERVIEW" | "TRIPS" | "DRIVERS" | "SETTLEMENT" | "ACCOUNT";


const BOOKING_CLOSE_OPTIONS = [
  { label: "15 minutes before departure", value: "15" },
  { label: "30 minutes before departure", value: "30" },
  { label: "1 hour before departure", value: "60" },
  { label: "2 hours before departure", value: "120" },
  { label: "3 hours before departure", value: "180" },
  { label: "6 hours before departure", value: "360" },
  { label: "1 day before departure", value: "1440" }
];

function getTodayDateInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function combineDateAndTimeToIso(dateValue: string, timeValue: string) {
  const localDate = new Date(`${dateValue}T${timeValue}:00`);

  if (Number.isNaN(localDate.getTime())) {
    throw new Error("Invalid departure date or time.");
  }

  return localDate.toISOString();
}

function subtractMinutesFromIso(isoValue: string, minutes: number) {
  const date = new Date(isoValue);
  date.setMinutes(date.getMinutes() - minutes);
  return date.toISOString();
}

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function getReadableApiError(data: unknown) {
  if (!data || typeof data !== "object") {
    return "Something went wrong.";
  }

  const record = data as {
    message?: unknown;
    error?: {
      message?: unknown;
    };
  };

  const message = record.error?.message || record.message;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  if (typeof message === "string") {
    return message;
  }

  return "Something went wrong.";
}

function getDriverStatusLabel(driver: DriverUser) {
  if (driver.userIsActive === false) {
    return "Account disabled globally";
  }

  if (driver.membershipIsActive === false) {
    return "Disabled for this operator";
  }

  return "Active for this operator";
}

function getDriverStatusClass(driver: DriverUser) {
  if (driver.userIsActive === false) {
    return "bg-red-900 text-red-100";
  }

  if (driver.membershipIsActive === false) {
    return "bg-amber-900 text-amber-100";
  }

  return "bg-emerald-900 text-emerald-100";
}

export default function OperatorPortalPage() {
  const [email, setEmail] = useState("operator@example.test");
  const [password, setPassword] = useState("password123");

  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);

  const [operator, setOperator] = useState<Operator | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [settlement, setSettlement] = useState<SettlementResponse | null>(null);

  const [drivers, setDrivers] = useState<DriverUser[]>([]);
  const [driverInvitations, setDriverInvitations] = useState<DriverInvitation[]>(
    []
  );
  

  const [boardingPointChoice, setBoardingPointChoice] = useState(
    "Nyabugogo Bus Station"
  );
  const [customBoardingPoint, setCustomBoardingPoint] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<OperatorTab>("OVERVIEW");

  const [busForm, setBusForm] = useState({
    plateNumber: "TEST-789-C",
    capacity: "28",
    busType: "Coaster",
    amenities: "USB Charging, Luggage Rack"
  });

  const [routeForm, setRouteForm] = useState({
    origin: "Kigali",
    destination: "Rubavu",
    boardingPoint: "Nyabugogo Terminal",
    dropoffPoint: "Rubavu Main Station",
    estimatedMinutes: "210",
    basePriceRwf: "5000"
  });

  const [tripForm, setTripForm] = useState({
    routeId: "",
    busId: "",
    capacity: "",
    departureDate: getTodayDateInputValue(),
    departureTime: "08:00",
    bookingClosesMinutesBefore: "30",
    priceRwf: "5000"
  });

  const [creatingDriverInvite, setCreatingDriverInvite] = useState(false);
  const [latestInviteLink, setLatestInviteLink] = useState("");

  const [driverInviteForm, setDriverInviteForm] = useState({
    fullName: "Test Driver",
    phoneNumber: "0788666001",
    email: "operator-driver001@example.test"
  });

  const operatorBuses = useMemo(
    () => buses.filter((bus) => bus.operatorId === user?.operatorId),
    [buses, user?.operatorId]
  );

  const selectedTripBus = useMemo(() => {
    return operatorBuses.find((bus) => bus.id === tripForm.busId) || null;
  }, [operatorBuses, tripForm.busId]);

  const operatorRoutes = useMemo(
    () => routes.filter((route) => route.operatorId === user?.operatorId),
    [routes, user?.operatorId]
  );

  const operatorTrips = useMemo(
    () => trips.filter((trip) => trip.operatorId === user?.operatorId),
    [trips, user?.operatorId]
  );
  
  const BOARDING_POINT_OPTIONS = [
    "Nyabugogo Bus Station",
    "Remera Bus Station",
    "Other / Custom"
  ];

  const upcomingOperatorTrips = useMemo(() => {
    const now = Date.now();

    return operatorTrips
      .filter((trip) => new Date(trip.departureTime).getTime() >= now)
      .sort(
        (a, b) =>
          new Date(a.departureTime).getTime() -
          new Date(b.departureTime).getTime()
      );
  }, [operatorTrips]);

  const pastOperatorTrips = useMemo(() => {
    const now = Date.now();

    return operatorTrips
      .filter((trip) => new Date(trip.departureTime).getTime() < now)
      .sort(
        (a, b) =>
          new Date(b.departureTime).getTime() -
          new Date(a.departureTime).getTime()
      );
  }, [operatorTrips]);

  useEffect(() => {
    restoreSession();
  }, []);

  useEffect(() => {
    if (token && user?.operatorId) {
      loadDashboard(token, user.operatorId);
    }
  }, [token, user?.operatorId]);

  useEffect(() => {
    const firstRoute = routes.find(
      (route) => route.operatorId === user?.operatorId
    );
    const firstBus = buses.find((bus) => bus.operatorId === user?.operatorId);

    setTripForm((current) => ({
      ...current,
      routeId: current.routeId || firstRoute?.id || "",
      busId: current.busId || firstBus?.id || ""
    }));
  }, [routes, buses, user?.operatorId]);

  async function requestJson<T>(
    path: string,
    init?: RequestInit,
    accessToken = token
  ): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(init?.headers || {})
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(getReadableApiError(data));
    }

    return data as T;
  }

  async function restoreSession() {
    const savedToken = localStorage.getItem("kbus_operator_token");

    if (!savedToken) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${savedToken}`
        }
      });

      const currentUser = await response.json();

      if (!response.ok) {
        logout();
        return;
      }

      if (currentUser.role !== "OPERATOR_ADMIN") {
        logout();
        return;
      }

      if (!currentUser.operatorId) {
        logout();
        return;
      }

      localStorage.setItem("kbus_operator_user", JSON.stringify(currentUser));

      setToken(savedToken);
      setUser(currentUser);
    } catch {
      logout();
    }
  }

  async function login() {
    setLoggingIn(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setError(getReadableApiError(result));
        return;
      }

      if (result.user.role !== "OPERATOR_ADMIN") {
        setError("This account is not allowed to access the operator portal.");
        return;
      }

      if (!result.user.operatorId) {
        setError("This operator admin account is not linked to an operator.");
        return;
      }

      localStorage.setItem("kbus_operator_token", result.accessToken);
      localStorage.setItem("kbus_operator_user", JSON.stringify(result.user));

      setToken(result.accessToken);
      setUser(result.user);

      await loadDashboard(result.accessToken, result.user.operatorId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect to API.");
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    localStorage.removeItem("kbus_operator_token");
    localStorage.removeItem("kbus_operator_user");

    setToken("");
    setUser(null);
    setOperator(null);
    setBuses([]);
    setRoutes([]);
    setTrips([]);
    setSettlement(null);
    setDrivers([]);
    setDriverInvitations([]);
    setLatestInviteLink("");
    setMessage("");
    setError("");
  }

  async function loadDashboard(
    accessToken = token,
    operatorId = user?.operatorId || ""
  ) {
    if (!operatorId) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const [operatorData, busesData, routesData, tripsData, settlementData] =
        await Promise.all([
          requestJson<Operator>("/api/operators/me", undefined, accessToken),
          requestJson<Bus[]>("/api/buses", undefined, accessToken),
          requestJson<RouteItem[]>("/api/routes", undefined, accessToken),
          requestJson<Trip[]>("/api/trips", undefined, accessToken),
          requestJson<SettlementResponse>(
            `/api/operators/${operatorId}/settlement`,
            undefined,
            accessToken
          )
        ]);

      setOperator(operatorData);
      setBuses(busesData);
      setRoutes(routesData);
      setTrips(tripsData);
      setSettlement(settlementData);

      await Promise.all([
        loadDrivers(accessToken),
        loadDriverInvitations(accessToken)
      ]);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load dashboard";

      if (errorMessage.includes("401") || errorMessage.includes("403")) {
        logout();
        setError("Session expired or not authorized. Please login again.");
        return;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function changePassword() {
    if (!token) return;

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setChangingPassword(true);
    setError("");
    setMessage("");

    try {
      await requestJson("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      setMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not change password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  async function createBus() {
    if (!user?.operatorId) {
      setError("Operator account is not linked to an operator.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson("/api/buses", {
        method: "POST",
        body: JSON.stringify({
          operatorId: user.operatorId,
          plateNumber: busForm.plateNumber.trim(),
          capacity: Number(busForm.capacity),
          busType: busForm.busType.trim(),
          amenities: busForm.amenities
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        })
      });

      setMessage("Bus created successfully.");
      setActiveTab("TRIPS");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create bus");
    } finally {
      setLoading(false);
    }
  }

  async function createRoute() {
    if (!user?.operatorId) {
      setError("Operator account is not linked to an operator.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson("/api/routes", {
        method: "POST",
        body: JSON.stringify({
          operatorId: user.operatorId,
          origin: routeForm.origin.trim(),
          destination: routeForm.destination.trim(),
          boardingPoint: routeForm.boardingPoint.trim(),
          dropoffPoint: routeForm.dropoffPoint.trim(),
          estimatedMinutes: routeForm.estimatedMinutes.trim()
            ? Number(routeForm.estimatedMinutes)
            : undefined,
          basePriceRwf: Number(routeForm.basePriceRwf)
        })
      });

      setMessage("Route created successfully.");
      setActiveTab("TRIPS");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create route");
    } finally {
      setLoading(false);
    }
  }

  async function createTrip() {
    if (!user?.operatorId) {
      setError("Operator account is not linked to an operator.");
      return;
    }

    if (!tripForm.routeId || !tripForm.busId) {
      setError("Create/select a route and bus before creating a trip.");
      return;
    }

    if (!tripForm.departureDate || !tripForm.departureTime) {
      setError("Choose a departure date and departure time.");
      return;
    }

    const price = Number(tripForm.priceRwf);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Trip price must be a valid amount greater than zero.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const departureTimeIso = combineDateAndTimeToIso(
        tripForm.departureDate,
        tripForm.departureTime
      );

      const bookingClosesAtIso = subtractMinutesFromIso(
        departureTimeIso,
        Number(tripForm.bookingClosesMinutesBefore)
      );

      if (new Date(departureTimeIso).getTime() <= Date.now()) {
        setError("Departure time must be in the future.");
        return;
      }

      await requestJson("/api/trips", {
        method: "POST",
        body: JSON.stringify({
          operatorId: user.operatorId,
          routeId: tripForm.routeId,
          busId: tripForm.busId,
          departureTime: departureTimeIso,
          bookingClosesAt: bookingClosesAtIso,
          priceRwf: price
        })
      });

      setMessage("Trip created successfully and is now searchable by passengers.");
      setActiveTab("TRIPS");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create trip");
    } finally {
      setLoading(false);
    }
  }


  //close trip 

  async function closeTrip(tripId: string) {
    if (!token) return;

    const confirmed = window.confirm(
      "Close booking for this trip? Passengers will no longer see or book it, but existing tickets remain valid."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/trips/${tripId}/close`, {
        method: "PATCH"
      });

      setMessage("Trip booking closed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not close trip.");
    } finally {
      setLoading(false);
    }
  }

  async function cancelTrip(tripId: string) {
    if (!token) return;

    const reason = window.prompt("Enter cancellation reason:");

    if (!reason || reason.trim().length < 3) {
      setError("Cancellation reason must be at least 3 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/trips/${tripId}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({
          reason: reason.trim()
        })
      });

      setMessage("Trip cancelled successfully.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel trip.");
    } finally {
      setLoading(false);
    }
  }

  async function changeTripBus(tripId: string) {
    if (!token) return;

    if (operatorBuses.length === 0) {
      setError("Create a bus before changing trip bus.");
      return;
    }

    const busOptions = operatorBuses
      .map((bus, index) => `${index + 1}. ${bus.plateNumber} (${bus.capacity} seats)`)
      .join("\n");

    const choice = window.prompt(
      `Choose new bus number:\n\n${busOptions}\n\nEnter option number:`
    );

    if (!choice) return;

    const index = Number(choice) - 1;
    const selectedBus = operatorBuses[index];

    if (!selectedBus) {
      setError("Invalid bus selection.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/trips/${tripId}/change-bus`, {
        method: "PATCH",
        body: JSON.stringify({
          busId: selectedBus.id
        })
      });

      setMessage(`Trip bus changed to ${selectedBus.plateNumber}.`);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change bus.");
    } finally {
      setLoading(false);
    }
  }

  async function loadDrivers(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<DriverUser[]>(
        "/api/operator/drivers",
        undefined,
        accessToken
      );

      setDrivers(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load drivers.");
    }
  }

  async function loadDriverInvitations(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<DriverInvitation[]>(
        "/api/operator/driver-invitations",
        undefined,
        accessToken
      );

      setDriverInvitations(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load driver invitations."
      );
    }
  }

  async function createDriverInvitation() {
    if (!token) return;

    setCreatingDriverInvite(true);
    setError("");
    setMessage("");
    setLatestInviteLink("");

    try {
      const result = await requestJson<CreateDriverInvitationResponse>(
        "/api/operator/driver-invitations",
        {
          method: "POST",
          body: JSON.stringify(driverInviteForm)
        }
      );

      setLatestInviteLink(result.inviteLink);
      setMessage("Driver invitation created. Copy the invite link for testing.");
      setActiveTab("DRIVERS");
      await loadDriverInvitations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create driver invitation."
      );
    } finally {
      setCreatingDriverInvite(false);
    }
  }

  async function revokeDriverInvitation(invitationId: string) {
    if (!token) return;

    setError("");
    setMessage("");

    try {
      await requestJson(`/api/operator/driver-invitations/${invitationId}/revoke`, {
        method: "PATCH"
      });

      setMessage("Driver invitation revoked.");
      setActiveTab("DRIVERS");
      await loadDriverInvitations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not revoke invitation."
      );
    }
  }

  async function updateDriverStatus(driverId: string, isActive: boolean) {
    if (!token) return;

    setError("");
    setMessage("");

    try {
      await requestJson(`/api/operator/drivers/${driverId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive
        })
      });

      setMessage(
        isActive
          ? "Driver enabled for this operator."
          : "Driver disabled for this operator."
      );
      setActiveTab("DRIVERS");
      await loadDrivers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update driver status."
      );
    }
  }

  if (!token || !user) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100">
        <section className="mx-auto flex min-h-screen max-w-md items-center px-6 py-8">
          <div className="w-full rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-300">
              K-BUS Operator Portal
            </p>

            <h1 className="mt-3 text-3xl font-black">Operator Login</h1>

            <p className="mt-2 text-sm text-slate-400">
              Login with your operator admin email and password.
            </p>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-800 bg-red-950 p-4 text-sm text-red-100">
                {error}
              </div>
            )}

            <label className="mt-6 block">
              <span className="text-sm font-bold text-slate-300">
                Email Address
              </span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-sm font-bold text-slate-300">Password</span>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </label>

            <button
              onClick={login}
              disabled={loggingIn}
              className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingIn ? "Logging in..." : "Login"}
            </button>

            <p className="mt-4 text-center text-xs text-slate-500">
              Test operator: operator@example.test / password123
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-300">
              K-BUS Operator Portal
            </p>

            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Operator Dashboard
            </h1>

            <p className="mt-2 max-w-3xl text-slate-300">
              Logged in as {user.fullName || user.email} ·{" "}
              {operator?.tradingName || "Operator"}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => loadDashboard()}
              className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500"
            >
              Refresh
            </button>

            <button
              onClick={() => setActiveTab("ACCOUNT")}
              className="rounded-2xl bg-slate-800 px-5 py-3 font-bold text-white hover:bg-slate-700"
            >
              Account
            </button>

            <button
              onClick={logout}
              className="rounded-2xl bg-slate-800 px-5 py-3 font-bold text-white hover:bg-slate-700"
            >
              Logout
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-2xl border border-emerald-800 bg-emerald-950 p-4 text-emerald-100">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 p-4 text-red-100">
            {error}
          </div>
        )}

        <div className="mb-8 flex flex-wrap gap-3">
          <TabButton
            label="Overview"
            active={activeTab === "OVERVIEW"}
            onClick={() => setActiveTab("OVERVIEW")}
          />

          <TabButton
            label="Trips"
            active={activeTab === "TRIPS"}
            onClick={() => setActiveTab("TRIPS")}
          />

          <TabButton
            label="Drivers"
            active={activeTab === "DRIVERS"}
            onClick={() => setActiveTab("DRIVERS")}
          />

          <TabButton
            label="Settlement"
            active={activeTab === "SETTLEMENT"}
            onClick={() => setActiveTab("SETTLEMENT")}
          />

          <TabButton
            label="Account"
            active={activeTab === "ACCOUNT"}
            onClick={() => setActiveTab("ACCOUNT")}
          />
        </div>

        {loading && (
          <div className="mb-6 rounded-3xl border border-slate-800 bg-slate-900 p-6 text-slate-300">
            Loading...
          </div>
        )}

        {activeTab === "OVERVIEW" && (
          <>
            {operator && (
              <div className="mb-6 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
                <div className="grid gap-3 md:grid-cols-4">
                  <InfoPill label="Legal Name" value={operator.legalName} />
                  <InfoPill label="Trading Name" value={operator.tradingName} />
                  <InfoPill label="TIN" value={operator.tin} />
                  <InfoPill label="Status" value={operator.status} />
                </div>
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-3">
              <MetricCard
                label="Trips"
                value={String(operatorTrips.length)}
                description="Created trips in your operator account"
              />

              <MetricCard
                label="Buses"
                value={String(operatorBuses.length)}
                description="Buses registered for this operator"
              />

              <MetricCard
                label="Drivers"
                value={String(drivers.length)}
                description="Accepted driver accounts linked to this operator"
              />
            </div>

            {settlement && (
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                <MetricCard
                  label="Gross Ticket Sales"
                  value={formatRwf(settlement.summary.grossTicketSalesRwf)}
                  description="Total passenger fares sold"
                />

                <MetricCard
                  label="Platform Commission"
                  value={formatRwf(settlement.summary.platformCommissionRwf)}
                  description="K-BUS commission invoices"
                />

                <MetricCard
                  label="Operator Payout"
                  value={formatRwf(settlement.summary.operatorPayoutRwf)}
                  description="Amount payable to operator"
                />
              </div>
            )}
          </>
        )}

        {activeTab === "TRIPS" && (
          <>
            <div className="grid gap-6 lg:grid-cols-3">
              <Panel title="Create Bus">
                <Field
                  label="Plate Number"
                  value={busForm.plateNumber}
                  onChange={(value) =>
                    setBusForm({ ...busForm, plateNumber: value })
                  }
                />

                <Field
                  label="Capacity"
                  value={busForm.capacity}
                  onChange={(value) =>
                    setBusForm({ ...busForm, capacity: value })
                  }
                />

                <Field
                  label="Bus Type"
                  value={busForm.busType}
                  onChange={(value) =>
                    setBusForm({ ...busForm, busType: value })
                  }
                />

                <Field
                  label="Amenities comma separated"
                  value={busForm.amenities}
                  onChange={(value) =>
                    setBusForm({ ...busForm, amenities: value })
                  }
                />

                <ActionButton disabled={loading} onClick={createBus}>
                  Create Bus
                </ActionButton>
              </Panel>

              <Panel title="Create Route">

                <SelectField
                  label="Origin District"
                  value={routeForm.origin}
                  onChange={(value: string) =>
                    setRouteForm({ ...routeForm, origin: value })
                  }
                  options={RWANDA_DISTRICTS.map((district) => ({
                    label: district,
                    value: district
                  }))}
                />

                <SelectField
                  label="Destination District"
                  value={routeForm.destination}
                  onChange={(value: string) =>
                    setRouteForm({ ...routeForm, destination: value })
                  }
                  options={RWANDA_DISTRICTS.map((district) => ({
                    label: district,
                    value: district
                  }))}
                />

                <SelectField
                  label="Boarding Point"
                  value={boardingPointChoice}
                  onChange={(value: string) => {
                    setBoardingPointChoice(value);

                    if (value !== "Other / Custom") {
                      setRouteForm({ ...routeForm, boardingPoint: value });
                      setCustomBoardingPoint("");
                    }
                  }}
                  options={BOARDING_POINT_OPTIONS.map((point) => ({
                    label: point,
                    value: point
                  }))}
                />

                {boardingPointChoice === "Other / Custom" && (
                  <Field
                    label="Custom Boarding Point"
                    value={customBoardingPoint}
                    onChange={(value: string) => {
                      setCustomBoardingPoint(value);
                      setRouteForm({ ...routeForm, boardingPoint: value });
                    }}
                    placeholder="Example: Kicukiro Centre, Rubavu Main Station..."
                  />
                )}

                <Field
                  label={
                    selectedTripBus
                      ? `Seats to sell on K-BUS Max ${selectedTripBus.capacity}`
                      : "Seats to sell on K-BUS"
                  }
                  value={tripForm.capacity}
                  onChange={(value: string) =>
                    setTripForm({ ...tripForm, capacity: value })
                  }
                  placeholder={
                    selectedTripBus
                      ? `Leave blank to use full bus capacity ${selectedTripBus.capacity}`
                      : "Select a bus first"
                  }
                />

                <Field
                  label="Drop-off Point"
                  value={routeForm.dropoffPoint}
                  onChange={(value) =>
                    setRouteForm({ ...routeForm, dropoffPoint: value })
                  }
                />

                <Field
                  label="Estimated Minutes"
                  value={routeForm.estimatedMinutes}
                  onChange={(value) =>
                    setRouteForm({ ...routeForm, estimatedMinutes: value })
                  }
                />

                <Field
                  label="Base Price RWF"
                  value={routeForm.basePriceRwf}
                  onChange={(value) =>
                    setRouteForm({ ...routeForm, basePriceRwf: value })
                  }
                />

                <ActionButton disabled={loading} onClick={createRoute}>
                  Create Route
                </ActionButton>
              </Panel>

              <Panel title="Create Trip">
                <label className="mt-3 block text-sm font-bold text-slate-300">
                  Route
                </label>
                <select
                  value={tripForm.routeId}
                  onChange={(event) =>
                    setTripForm({ ...tripForm, routeId: event.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                >
                  <option value="">Select route</option>
                  {operatorRoutes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.origin} → {route.destination}
                    </option>
                  ))}
                </select>

                <label className="mt-3 block text-sm font-bold text-slate-300">
                  Bus
                </label>

                
                <select
                  value={tripForm.busId}
                  onChange={(event) =>
                    setTripForm({ ...tripForm, busId: event.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                >
                  <option value="">Select bus</option>
                  {operatorBuses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.plateNumber} · {bus.capacity} seats
                    </option>
                  ))}
                </select>

                <label className="mt-3 block text-sm font-bold text-slate-300">
                  Departure Date
                </label>
                <input
                  type="date"
                  min={getTodayDateInputValue()}
                  value={tripForm.departureDate}
                  onChange={(event) =>
                    setTripForm({ ...tripForm, departureDate: event.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                />

                <label className="mt-3 block text-sm font-bold text-slate-300">
                  Departure Time
                </label>
                <input
                  type="time"
                  step={300}
                  value={tripForm.departureTime}
                  onChange={(event) =>
                    setTripForm({ ...tripForm, departureTime: event.target.value })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                />

                <label className="mt-3 block text-sm font-bold text-slate-300">
                  Booking Closes
                </label>
                <select
                  value={tripForm.bookingClosesMinutesBefore}
                  onChange={(event) =>
                    setTripForm({
                      ...tripForm,
                      bookingClosesMinutesBefore: event.target.value
                    })
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                >
                  {BOOKING_CLOSE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <Field
                  label="Price RWF"
                  value={tripForm.priceRwf}
                  onChange={(value) =>
                    setTripForm({ ...tripForm, priceRwf: value })
                  }
                />

                

                <ActionButton disabled={loading} onClick={createTrip}>
                  Create Trip
                </ActionButton>
              </Panel>

             



              <ListPanel title={`Routes (${operatorRoutes.length})`}>
                {operatorRoutes.map((route) => (
                  <div key={route.id} className="rounded-2xl bg-slate-950 p-4">
                    <p className="font-black">
                      {route.origin} → {route.destination}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {route.boardingPoint} → {route.dropoffPoint}
                    </p>
                    <p className="mt-1 text-sm font-bold text-emerald-300">
                      {formatRwf(route.basePriceRwf)}
                    </p>
                    
                  </div>
                ))}

                {operatorRoutes.length === 0 && (
                  <EmptyText>No routes yet.</EmptyText>
                )}
              </ListPanel>

              <ListPanel title={`Upcoming Trips (${upcomingOperatorTrips.length})`}>
                {upcomingOperatorTrips.map((trip) => (
                  <div key={trip.id} className="rounded-2xl bg-slate-950 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-black">
                        {trip.route.origin} → {trip.route.destination}
                      </p>
                      {(trip.status === "OPEN" || trip.status === "FULL") && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            onClick={() => closeTrip(trip.id)}
                            disabled={loading}
                            className="rounded-xl bg-amber-700 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Close Booking
                          </button>

                          <button
                            onClick={() => changeTripBus(trip.id)}
                            disabled={loading}
                            className="rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Change Bus
                          </button>

                          <button
                            onClick={() => cancelTrip(trip.id)}
                            disabled={loading}
                            className="rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Cancel Trip
                          </button>
                        </div>
                      )}
                      <span className="rounded-full bg-blue-950 px-3 py-1 text-xs font-bold text-blue-200">
                        {trip.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-400">
                      {formatDate(trip.departureTime)}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Bus: {trip.bus.plateNumber}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Seats: {trip.confirmedCount} confirmed · {trip.reservedCount} held ·{" "}
                      {trip.capacity} capacity
                    </p>

                    <p className="mt-1 text-sm font-bold text-emerald-300">
                      {formatRwf(trip.priceRwf)}
                    </p>
                  </div>
                ))}

                {upcomingOperatorTrips.length === 0 && (
                  <EmptyText>No upcoming trips.</EmptyText>
                )}
              </ListPanel>
            </div>


            <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Trip History</h2>
              <p className="mt-1 text-sm text-slate-400">
                Past trips  details no confusing daily operations.
              </p>

              <div className="mt-5 space-y-3">
                {pastOperatorTrips.map((trip) => (
                  <div key={trip.id} className="rounded-2xl bg-slate-950 p-4 opacity-80">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-black">
                        {trip.route.origin} → {trip.route.destination}
                      </p>

                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-300">
                       TRIP HISTORY
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-400">
                      Departed: {formatDate(trip.departureTime)}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Bus: {trip.bus.plateNumber}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Boarded/Sold: {trip.confirmedCount} confirmed
                    </p>

                    <p className="mt-1 text-sm font-bold text-emerald-300">
                      {formatRwf(trip.priceRwf)}
                    </p>
                  </div>
                ))}

                {pastOperatorTrips.length === 0 && (
                  <EmptyText>No trip history yet.</EmptyText>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === "DRIVERS" && (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
                <h2 className="text-2xl font-black">Invite Driver</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Invite a driver to create their own account and password.
                </p>

                <Field
                  label="Full Name"
                  value={driverInviteForm.fullName}
                  onChange={(value) =>
                    setDriverInviteForm({
                      ...driverInviteForm,
                      fullName: value
                    })
                  }
                />

                <Field
                  label="Phone Number"
                  value={driverInviteForm.phoneNumber}
                  onChange={(value) =>
                    setDriverInviteForm({
                      ...driverInviteForm,
                      phoneNumber: value
                    })
                  }
                />

                <Field
                  label="Email"
                  value={driverInviteForm.email}
                  onChange={(value) =>
                    setDriverInviteForm({
                      ...driverInviteForm,
                      email: value
                    })
                  }
                />

                <button
                  onClick={createDriverInvitation}
                  disabled={creatingDriverInvite}
                  className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingDriverInvite
                    ? "Creating Invitation..."
                    : "Create Invite Link"}
                </button>

                {latestInviteLink && (
                  <div className="mt-5 rounded-2xl border border-blue-800 bg-blue-950 p-4">
                    <p className="text-sm font-bold text-blue-100">
                      Invite Link
                    </p>
                    <p className="mt-2 break-all text-sm text-blue-200">
                      {latestInviteLink}
                    </p>

                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(latestInviteLink)
                      }
                      className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500"
                    >
                      Copy Link
                    </button>

                    <p className="mt-3 text-xs text-blue-300">
                      Email/SMS sending will be connected later. For now, copy
                      this link for testing.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
                <h2 className="text-2xl font-black">Driver Invitations</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Pending, accepted, revoked, and expired invitations.
                </p>

                <div className="mt-5 space-y-3">
                  {driverInvitations.map((invitation) => (
                    <div
                      key={invitation.id}
                      className="rounded-2xl bg-slate-950 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black">
                            {invitation.fullName || invitation.email}
                          </p>
                          <p className="mt-1 text-sm text-slate-400">
                            {invitation.email}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Phone: {invitation.phoneNumber || "N/A"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Expires: {formatDate(invitation.expiresAt)}
                          </p>
                          {invitation.acceptedAt && (
                            <p className="mt-1 text-xs text-slate-500">
                              Accepted: {formatDate(invitation.acceptedAt)}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold">
                            {invitation.status}
                          </span>

                          {invitation.status === "PENDING" && (
                            <button
                              onClick={() =>
                                revokeDriverInvitation(invitation.id)
                              }
                              className="rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {driverInvitations.length === 0 && (
                    <p className="rounded-2xl bg-slate-950 p-4 text-slate-500">
                      No driver invitations found.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Drivers</h2>
              <p className="mt-1 text-sm text-slate-400">
                Accepted driver accounts linked to your operator.
              </p>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {drivers.map((driver) => (
                  <div key={driver.id} className="rounded-2xl bg-slate-950 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-black">
                          {driver.fullName || driver.email}
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                          {driver.email || "No email"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Phone: {driver.phoneNumber}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getDriverStatusClass(
                            driver
                          )}`}
                        >
                          {getDriverStatusLabel(driver)}
                        </span>

                        {driver.mustChangePassword && (
                          <span className="rounded-full bg-blue-900 px-3 py-1 text-xs font-bold text-blue-100">
                            Temporary password
                          </span>
                        )}

                        <button
                          onClick={() =>
                            updateDriverStatus(
                              driver.id,
                              !(driver.membershipIsActive ?? driver.isActive)
                            )
                          }
                          className="rounded-xl bg-slate-700 px-3 py-2 text-xs font-bold text-white hover:bg-slate-600"
                        >
                          {driver.membershipIsActive === false
                            ? "Enable for Operator"
                            : "Disable for Operator"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {drivers.length === 0 && (
                  <p className="rounded-2xl bg-slate-950 p-4 text-slate-500">
                    No accepted drivers found.
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === "SETTLEMENT" && (
          <>
            {settlement ? (
              <div className="grid gap-5 md:grid-cols-3">
                <MetricCard
                  label="Gross Ticket Sales"
                  value={formatRwf(settlement.summary.grossTicketSalesRwf)}
                  description="Total passenger fares sold"
                />

                <MetricCard
                  label="Platform Commission"
                  value={formatRwf(settlement.summary.platformCommissionRwf)}
                  description="K-BUS commission invoices"
                />

                <MetricCard
                  label="Operator Payout"
                  value={formatRwf(settlement.summary.operatorPayoutRwf)}
                  description="Amount payable to operator"
                />

                <MetricCard
                  label="Passenger Receipts"
                  value={String(settlement.summary.passengerReceiptCount)}
                  description="Receipts issued to passengers"
                />

                <MetricCard
                  label="Platform Invoices"
                  value={String(settlement.summary.platformInvoiceCount)}
                  description="Invoices from K-BUS to operator"
                />

                <MetricCard
                  label="Fiscal Documents"
                  value={String(settlement.summary.fiscalDocumentCount)}
                  description="Total fiscal records"
                />
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
                Settlement data is not available yet.
              </div>
            )}
          </>
        )}

        {activeTab === "ACCOUNT" && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
            <h2 className="text-2xl font-black">Account Security</h2>
            <p className="mt-1 text-sm text-slate-400">
              Manage your operator portal password.
            </p>

            <div className="mt-5">
              <Field
                label="Current Password"
                value={currentPassword}
                onChange={setCurrentPassword}
              />

              <Field
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
              />

              <button
                onClick={changePassword}
                disabled={changingPassword}
                className="mt-5 rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {changingPassword ? "Changing..." : "Change Password"}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-950 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-2 font-black text-white">{value}</p>
    </div>
  );
}

