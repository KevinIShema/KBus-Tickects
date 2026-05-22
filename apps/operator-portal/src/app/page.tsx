"use client";

import { useEffect, useMemo, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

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

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export default function OperatorPortalPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");

  const [buses, setBuses] = useState<Bus[]>([]);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [settlement, setSettlement] = useState<SettlementResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [busForm, setBusForm] = useState({
    plateNumber: "TEST-456-B",
    capacity: "28",
    busType: "Coaster",
    amenities: "USB Charging, Luggage Rack"
  });

  const [routeForm, setRouteForm] = useState({
    origin: "Kigali",
    destination: "Huye",
    boardingPoint: "Nyabugogo Terminal",
    dropoffPoint: "Huye Main Station",
    estimatedMinutes: "150",
    basePriceRwf: "3500"
  });

  const [tripForm, setTripForm] = useState({
    routeId: "",
    busId: "",
    departureTime: "2026-06-02T08:00:00.000Z",
    bookingClosesAt: "2026-06-02T07:30:00.000Z",
    priceRwf: "3500"
  });

  const selectedOperator = useMemo(
    () => operators.find((operator) => operator.id === selectedOperatorId),
    [operators, selectedOperatorId]
  );

  const operatorBuses = useMemo(
    () => buses.filter((bus) => bus.operatorId === selectedOperatorId),
    [buses, selectedOperatorId]
  );

  const operatorRoutes = useMemo(
    () => routes.filter((route) => route.operatorId === selectedOperatorId),
    [routes, selectedOperatorId]
  );

  const operatorTrips = useMemo(
    () => trips.filter((trip) => trip.operatorId === selectedOperatorId),
    [trips, selectedOperatorId]
  );

  async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {})
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    return data as T;
  }

  async function loadAll() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const [operatorsData, busesData, routesData, tripsData] = await Promise.all([
        requestJson<Operator[]>("/api/operators"),
        requestJson<Bus[]>("/api/buses"),
        requestJson<RouteItem[]>("/api/routes"),
        requestJson<Trip[]>("/api/trips")
      ]);

      setOperators(operatorsData);
      setBuses(busesData);
      setRoutes(routesData);
      setTrips(tripsData);

      const nextOperatorId = selectedOperatorId || operatorsData[0]?.id || "";
      setSelectedOperatorId(nextOperatorId);

      if (nextOperatorId) {
        await loadSettlement(nextOperatorId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  async function loadSettlement(operatorId: string) {
    if (!operatorId) return;

    try {
      const data = await requestJson<SettlementResponse>(
        `/api/operators/${operatorId}/settlement`
      );
      setSettlement(data);
    } catch {
      setSettlement(null);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (selectedOperatorId) {
      loadSettlement(selectedOperatorId);

      const firstRoute = routes.find((route) => route.operatorId === selectedOperatorId);
      const firstBus = buses.find((bus) => bus.operatorId === selectedOperatorId);

      setTripForm((current) => ({
        ...current,
        routeId: current.routeId || firstRoute?.id || "",
        busId: current.busId || firstBus?.id || ""
      }));
    }
  }, [selectedOperatorId, routes, buses]);

  async function createBus() {
    if (!selectedOperatorId) {
      setError("Select an operator first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson("/api/buses", {
        method: "POST",
        body: JSON.stringify({
          operatorId: selectedOperatorId,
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
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create bus");
    } finally {
      setLoading(false);
    }
  }

  async function createRoute() {
    if (!selectedOperatorId) {
      setError("Select an operator first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson("/api/routes", {
        method: "POST",
        body: JSON.stringify({
          operatorId: selectedOperatorId,
          origin: routeForm.origin.trim(),
          destination: routeForm.destination.trim(),
          boardingPoint: routeForm.boardingPoint.trim(),
          dropoffPoint: routeForm.dropoffPoint.trim(),
          estimatedMinutes: Number(routeForm.estimatedMinutes),
          basePriceRwf: Number(routeForm.basePriceRwf)
        })
      });

      setMessage("Route created successfully.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create route");
    } finally {
      setLoading(false);
    }
  }

  async function createTrip() {
    if (!selectedOperatorId) {
      setError("Select an operator first.");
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
          operatorId: selectedOperatorId,
          routeId: tripForm.routeId,
          busId: tripForm.busId,
          departureTime: tripForm.departureTime.trim(),
          bookingClosesAt: tripForm.bookingClosesAt.trim(),
          priceRwf: Number(tripForm.priceRwf)
        })
      });

      setMessage("Trip created successfully and is now searchable by passengers.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create trip");
    } finally {
      setLoading(false);
    }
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
              Create buses, routes and scheduled trips. Settlement totals are shown
              for operator financial visibility.
            </p>
          </div>

          <button
            onClick={loadAll}
            className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500"
          >
            Refresh
          </button>
        </div>

        <div className="mb-6 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
          <label className="mb-2 block text-sm font-bold text-slate-300">
            Select Operator
          </label>

          <select
            value={selectedOperatorId}
            onChange={(event) => setSelectedOperatorId(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            {operators.map((operator) => (
              <option key={operator.id} value={operator.id}>
                {operator.tradingName} — {operator.legalName}
              </option>
            ))}
          </select>

          {selectedOperator && (
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <InfoPill label="Legal Name" value={selectedOperator.legalName} />
              <InfoPill label="Trading Name" value={selectedOperator.tradingName} />
              <InfoPill label="TIN" value={selectedOperator.tin} />
              <InfoPill label="Status" value={selectedOperator.status} />
            </div>
          )}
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

        <div className="grid gap-6 lg:grid-cols-3">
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
        </div>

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
