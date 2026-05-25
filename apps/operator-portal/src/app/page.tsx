"use client";

import { useEffect, useMemo, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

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

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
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

  const [loading, setLoading] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  
  const [showPasswordPanel, setShowPasswordPanel] = useState(false);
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
    departureTime: "2026-06-03T08:00:00.000Z",
    bookingClosesAt: "2026-06-03T07:30:00.000Z",
    priceRwf: "5000"
  });

  const [drivers, setDrivers] = useState<DriverUser[]>([]);
  const [driverInvitations, setDriverInvitations] = useState<DriverInvitation[]>([]);
  const [creatingDriverInvite, setCreatingDriverInvite] = useState(false);
  const [latestInviteLink, setLatestInviteLink] = useState("");

  const [driverInviteForm, setDriverInviteForm] = useState({
    fullName: "Test Driver",
    phoneNumber: "0788666001",
    email: "operator-driver001@example.test"
  });

  const operatorBuses = useMemo(
    () => buses.filter((bus) => bus.operatorId === user?.operatorId),
    [buses, user]
  );

  const operatorRoutes = useMemo(
    () => routes.filter((route) => route.operatorId === user?.operatorId),
    [routes, user]
  );

  const operatorTrips = useMemo(
    () => trips.filter((trip) => trip.operatorId === user?.operatorId),
    [trips, user]
  );

  useEffect(() => {
    restoreSession();
  }, []);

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

  useEffect(() => {
    if (token && user?.operatorId) {
      loadDashboard(token, user.operatorId);
    }
  }, [token, user?.operatorId]);

  useEffect(() => {
    const firstRoute = routes.find((route) => route.operatorId === user?.operatorId);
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
    throw new Error(JSON.stringify(data));
  }

  return data as T;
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

      console.log("Operator login result:", result);

      if (!response.ok) {
        setError(JSON.stringify(result));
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

      setTimeout(() => {
        loadDashboard(result.accessToken, result.user.operatorId);
      }, 0);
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
    setMessage("");
    setError("");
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
      setShowPasswordPanel(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change password.");
    } finally {
      setChangingPassword(false);
    }
  }

  async function loadDashboard(accessToken = token, operatorId = user?.operatorId || "") {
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
      await loadDrivers(accessToken);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load dashboard";

      if (message.includes("401") || message.includes("403")) {
        logout();
        setError("Session expired or not authorized. Please login again.");
        return;
      }

      setError(message);
    } finally {
      setLoading(false);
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
          estimatedMinutes: Number(routeForm.estimatedMinutes),
          basePriceRwf: Number(routeForm.basePriceRwf)
        })
      });

      setMessage("Route created successfully.");
      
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

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson("/api/trips", {
        method: "POST",
        body: JSON.stringify({
          operatorId: user.operatorId,
          routeId: tripForm.routeId,
          busId: tripForm.busId,
          departureTime: tripForm.departureTime.trim(),
          bookingClosesAt: tripForm.bookingClosesAt.trim(),
          priceRwf: Number(tripForm.priceRwf)
        })
      });

      setMessage("Trip created successfully and is now searchable by passengers.");
      await loadDashboard();
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create trip");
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

    try {
      await requestJson(`/api/operator/driver-invitations/${invitationId}/revoke`, {
        method: "PATCH"
      });

      setMessage("Driver invitation revoked.");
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

    try {
      await requestJson(`/api/operator/drivers/${driverId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive
        })
      });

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
              Trip Management
            </h1>
            <p className="mt-2 max-w-3xl text-slate-300">
              Logged in as {user.fullName || user.email} · {operator?.tradingName || "Operator"}
            </p>
          </div>

          <div className="flex gap-3">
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

        {activeTab === "ACCOUNT" && (
          <div className="mb-6 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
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

        {settlement && (
          <div className="mb-8 grid gap-5 md:grid-cols-3">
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
        {activeTab === "DRIVERS" && (
          <>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
                <h2 className="text-2xl font-black">Invite Driver</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Invite a driver to create their own account and password.
                </p>

                <Field
                  label="Full Name"
                  value={driverInviteForm.fullName}
                  onChange={(value) =>
                    setDriverInviteForm({ ...driverInviteForm, fullName: value })
                  }
                />

                <Field
                  label="Phone Number"
                  value={driverInviteForm.phoneNumber}
                  onChange={(value) =>
                    setDriverInviteForm({ ...driverInviteForm, phoneNumber: value })
                  }
                />

                <Field
                  label="Email"
                  value={driverInviteForm.email}
                  onChange={(value) =>
                    setDriverInviteForm({ ...driverInviteForm, email: value })
                  }
                />

                <button
                  onClick={createDriverInvitation}
                  disabled={creatingDriverInvite}
                  className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingDriverInvite ? "Creating Invitation..." : "Create Invite Link"}
                </button>

                {latestInviteLink && (
                  <div className="mt-5 rounded-2xl border border-blue-800 bg-blue-950 p-4">
                    <p className="text-sm font-bold text-blue-100">Invite Link</p>
                    <p className="mt-2 break-all text-sm text-blue-200">
                      {latestInviteLink}
                    </p>

                    <button
                      onClick={() => navigator.clipboard.writeText(latestInviteLink)}
                      className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500"
                    >
                      Copy Link
                    </button>

                    <p className="mt-3 text-xs text-blue-300">
                      Email/SMS sending will be connected later. For now, copy this link for testing.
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
                    <div key={invitation.id} className="rounded-2xl bg-slate-950 p-4">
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
                              onClick={() => revokeDriverInvitation(invitation.id)}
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
                        <p className="font-black">{driver.fullName || driver.email}</p>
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

          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
            <h2 className="text-2xl font-black">Driver Invitations</h2>
            <p className="mt-1 text-sm text-slate-400">
              Pending, accepted, revoked, and expired invitations.
            </p>

            <div className="mt-5 space-y-3">
              {driverInvitations.map((invitation) => (
                <div key={invitation.id} className="rounded-2xl bg-slate-950 p-4">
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
                          onClick={() => revokeDriverInvitation(invitation.id)}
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
                    <p className="font-black">{driver.fullName || driver.email}</p>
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
                        updateDriverStatus(driver.id, !(driver.membershipIsActive ?? driver.isActive))
                      }
                      className="rounded-xl bg-slate-700 px-3 py-2 text-xs font-bold text-white hover:bg-slate-600"
                    >
                      {driver.membershipIsActive === false ? "Enable for Operator" : "Disable for Operator"}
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


        {activeTab === "OVERVIEW" && (
          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
              <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Operator
              </p>
              <p className="mt-3 text-2xl font-black text-white">
                {operator?.tradingName || "N/A"}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Status: {operator?.status || "N/A"}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
              <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Trips
              </p>
              <p className="mt-3 text-2xl font-black text-white">{trips.length}</p>
              <p className="mt-2 text-sm text-slate-400">
                Created trips in your operator account.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
              <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Drivers
              </p>
              <p className="mt-3 text-2xl font-black text-white">{drivers.length}</p>
              <p className="mt-2 text-sm text-slate-400">
                Accepted driver accounts linked to this operator.
              </p>
            </div>
          </div>
        )}
        {/* <div className="grid gap-6 lg:grid-cols-3">
          <Panel title="Create Bus">
            <Field
              label="Plate Number"
              value={busForm.plateNumber}
              onChange={(value) => setBusForm({ ...busForm, plateNumber: value })}
            />
            <Field
              label="Capacity"
              value={busForm.capacity}
              onChange={(value) => setBusForm({ ...busForm, capacity: value })}
            />
            <Field
              label="Bus Type"
              value={busForm.busType}
              onChange={(value) => setBusForm({ ...busForm, busType: value })}
            />
            <Field
              label="Amenities comma separated"
              value={busForm.amenities}
              onChange={(value) => setBusForm({ ...busForm, amenities: value })}
            />

            <ActionButton disabled={loading} onClick={createBus}>
              Create Bus
            </ActionButton>
          </Panel>

          <Panel title="Create Route">
            <Field
              label="Origin"
              value={routeForm.origin}
              onChange={(value) => setRouteForm({ ...routeForm, origin: value })}
            />
            <Field
              label="Destination"
              value={routeForm.destination}
              onChange={(value) => setRouteForm({ ...routeForm, destination: value })}
            />
            <Field
              label="Boarding Point"
              value={routeForm.boardingPoint}
              onChange={(value) => setRouteForm({ ...routeForm, boardingPoint: value })}
            />
            <Field
              label="Drop-off Point"
              value={routeForm.dropoffPoint}
              onChange={(value) => setRouteForm({ ...routeForm, dropoffPoint: value })}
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
              onChange={(value) => setRouteForm({ ...routeForm, basePriceRwf: value })}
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

            <Field
              label="Departure Time ISO"
              value={tripForm.departureTime}
              onChange={(value) => setTripForm({ ...tripForm, departureTime: value })}
            />
            <Field
              label="Booking Closes At ISO"
              value={tripForm.bookingClosesAt}
              onChange={(value) => setTripForm({ ...tripForm, bookingClosesAt: value })}
            />
            <Field
              label="Price RWF"
              value={tripForm.priceRwf}
              onChange={(value) => setTripForm({ ...tripForm, priceRwf: value })}
            />

            <ActionButton disabled={loading} onClick={createTrip}>
              Create Trip
            </ActionButton>
          </Panel>
        </div> */}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <ListPanel title={`Buses (${operatorBuses.length})`}>
            {operatorBuses.map((bus) => (
              <div key={bus.id} className="rounded-2xl bg-slate-950 p-4">
                <p className="font-black">{bus.plateNumber}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {bus.capacity} seats · {bus.busType || "Bus"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {bus.amenities?.join(", ") || "No amenities"}
                </p>
              </div>
            ))}
            {operatorBuses.length === 0 && <EmptyText>No buses yet.</EmptyText>}
          </ListPanel>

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
            {operatorRoutes.length === 0 && <EmptyText>No routes yet.</EmptyText>}
          </ListPanel>

          <ListPanel title={`Trips (${operatorTrips.length})`}>
            {operatorTrips.map((trip) => (
              <div key={trip.id} className="rounded-2xl bg-slate-950 p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-black">
                    {trip.route.origin} → {trip.route.destination}
                  </p>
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
                  Seats: {trip.confirmedCount} confirmed · {trip.reservedCount} held · {trip.capacity} capacity
                </p>
                <p className="mt-1 text-sm font-bold text-emerald-300">
                  {formatRwf(trip.priceRwf)}
                </p>
              </div>
            ))}
            {operatorTrips.length === 0 && <EmptyText>No trips yet.</EmptyText>}
          </ListPanel>
        </div>
      </section>
    </main>
  );
}

function Panel({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
      <h2 className="text-2xl font-black">{title}</h2>
      {children}
    </div>
  );
}

function ListPanel({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
      <h2 className="text-2xl font-black">{title}</h2>
      {children}
    </div>
  );
}
function TabButton({
  label,
  active,
  onClick
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl px-4 py-3 text-sm font-black transition ${
        active
          ? "bg-blue-500 text-slate-950"
          : "bg-slate-900 text-slate-300 hover:bg-slate-800"
      }`}
    >
      {label}
    </button>
  );
}




function Field({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="mt-3 block">
      <span className="text-sm font-bold text-slate-300">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
      />
    </label>
  );
}

function ActionButton({
  children,
  onClick,
  disabled
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function MetricCard({
  label,
  value,
  description
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1 font-bold text-white">{value}</p>
    </div>
  );
}

function EmptyText({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-slate-950 p-4 text-slate-500">{children}</p>;
}
