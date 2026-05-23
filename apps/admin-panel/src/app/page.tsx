"use client";

import { useEffect, useState } from "react";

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

type AdminSettlementOverview = {
  summary: {
    operatorCount: number;
    fiscalDocumentCount: number;
    passengerReceiptCount: number;
    platformInvoiceCount: number;
    totalGrossTicketSalesRwf: number;
    totalPlatformCommissionRwf: number;
    totalOperatorPayoutRwf: number;
  };
  byOperator: Array<{
    operator: {
      id: string;
      legalName: string;
      tradingName: string;
      tin: string;
      status: string;
    };
    grossTicketSalesRwf: number;
    platformCommissionRwf: number;
    operatorPayoutRwf: number;
    passengerReceiptCount: number;
    platformInvoiceCount: number;
    fiscalDocumentCount: number;
  }>;
  recentDocuments: Array<{
    id: string;
    operatorId: string | null;
    operatorName: string;
    bookingRef: string;
    passengerName: string;
    documentType: string;
    status: string;
    sellerName: string;
    sellerTin: string;
    buyerName?: string | null;
    buyerTin?: string | null;
    grossAmountRwf: number;
    vatAmountRwf: number;
    taxCategory: string;
    mockInvoiceNumber: string;
    verificationCode: string;
    createdAt: string;
  }>;
};

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export default function AdminPage() {
  const [email, setEmail] = useState("admin@example.test");
  const [password, setPassword] = useState("password123");

  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<AdminSettlementOverview | null>(null);

  const [loggingIn, setLoggingIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedToken = localStorage.getItem("kbus_admin_token");
    const savedUser = localStorage.getItem("kbus_admin_user");

    if (savedToken) {
      setToken(savedToken);
    }

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token]);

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
        setError(JSON.stringify(result));
        return;
      }

      if (result.user.role !== "PLATFORM_ADMIN") {
        setError("This account is not allowed to access the admin panel.");
        return;
      }

      localStorage.setItem("kbus_admin_token", result.accessToken);
      localStorage.setItem("kbus_admin_user", JSON.stringify(result.user));

      setToken(result.accessToken);
      setUser(result.user);
    } catch {
      setError("Could not connect to API. Make sure pnpm dev:api is running.");
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    localStorage.removeItem("kbus_admin_token");
    localStorage.removeItem("kbus_admin_user");
    setToken("");
    setUser(null);
    setData(null);
    setError("");
  }

  async function loadOverview(accessToken = token) {
    if (!accessToken) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/settlements/overview`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          logout();
          setError("Session expired or not authorized. Please login again.");
          return;
        }

        setError(JSON.stringify(result));
        return;
      }

      setData(result);
    } catch {
      setError("Could not load admin overview. Check API connection.");
    } finally {
      setLoading(false);
    }
  }

  if (!token || !user) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100">
        <section className="mx-auto flex min-h-screen max-w-md items-center px-6 py-8">
          <div className="w-full rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
              K-BUS Admin
            </p>

            <h1 className="mt-3 text-3xl font-black">Platform Login</h1>

            <p className="mt-2 text-sm text-zinc-400">
              Login with your admin email address and password.
            </p>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-800 bg-red-950 p-4 text-sm text-red-100">
                {error}
              </div>
            )}

            <label className="mt-6 block">
              <span className="text-sm font-bold text-zinc-300">
                Email Address
              </span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-sm font-bold text-zinc-300">Password</span>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
              />
            </label>

            <button
              onClick={login}
              disabled={loggingIn}
              className="mt-6 w-full rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white shadow-lg shadow-emerald-900/30 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingIn ? "Logging in..." : "Login"}
            </button>

            <p className="mt-4 text-center text-xs text-zinc-500">
              Test admin: admin@example.test / password123
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
              K-BUS Admin Panel
            </p>

            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Platform Settlement Overview
            </h1>

            <p className="mt-2 max-w-3xl text-zinc-300">
              Logged in as {user.fullName || user.email} · {user.role}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => loadOverview()}
              className="rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-500"
            >
              Refresh
            </button>

            <button
              onClick={logout}
              className="rounded-2xl bg-zinc-800 px-5 py-3 font-bold text-white hover:bg-zinc-700"
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 p-4 text-red-100">
            {error}
          </div>
        )}

        {loading && (
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-300">
            Loading platform settlement overview...
          </div>
        )}

        {data && (
          <>
            <div className="grid gap-5 md:grid-cols-4">
              <MetricCard
                label="Gross Ticket Sales"
                value={formatRwf(data.summary.totalGrossTicketSalesRwf)}
                description="Total fares paid by passengers"
              />
              <MetricCard
                label="Platform Commission"
                value={formatRwf(data.summary.totalPlatformCommissionRwf)}
                description="K-BUS platform revenue"
              />
              <MetricCard
                label="Operator Payouts"
                value={formatRwf(data.summary.totalOperatorPayoutRwf)}
                description="Amount payable to bus operators"
              />
              <MetricCard
                label="Operators"
                value={String(data.summary.operatorCount)}
                description="Registered bus operators"
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <MetricCard
                label="Passenger Receipts"
                value={String(data.summary.passengerReceiptCount)}
                description="Operator EBM-style receipts issued"
              />
              <MetricCard
                label="Platform Invoices"
                value={String(data.summary.platformInvoiceCount)}
                description="K-BUS commission invoices to operators"
              />
              <MetricCard
                label="Fiscal Documents"
                value={String(data.summary.fiscalDocumentCount)}
                description="All fiscal records generated"
              />
            </div>

            <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Operator Summary</h2>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[950px] border-collapse text-left">
                  <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Operator</th>
                      <th className="px-4 py-3">TIN</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Gross Sales</th>
                      <th className="px-4 py-3">Commission</th>
                      <th className="px-4 py-3">Payout</th>
                      <th className="px-4 py-3">Receipts</th>
                      <th className="px-4 py-3">Invoices</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.byOperator.map((item) => (
                      <tr
                        key={item.operator.id}
                        className="border-t border-zinc-800 text-sm text-zinc-200"
                      >
                        <td className="px-4 py-4">
                          <div className="font-bold">
                            {item.operator.tradingName}
                          </div>
                          <div className="text-xs text-zinc-500">
                            {item.operator.legalName}
                          </div>
                        </td>
                        <td className="px-4 py-4">{item.operator.tin}</td>
                        <td className="px-4 py-4">{item.operator.status}</td>
                        <td className="px-4 py-4 font-bold">
                          {formatRwf(item.grossTicketSalesRwf)}
                        </td>
                        <td className="px-4 py-4 font-bold text-emerald-300">
                          {formatRwf(item.platformCommissionRwf)}
                        </td>
                        <td className="px-4 py-4 font-bold">
                          {formatRwf(item.operatorPayoutRwf)}
                        </td>
                        <td className="px-4 py-4">
                          {item.passengerReceiptCount}
                        </td>
                        <td className="px-4 py-4">
                          {item.platformInvoiceCount}
                        </td>
                      </tr>
                    ))}

                    {data.byOperator.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-4 py-10 text-center text-zinc-400"
                        >
                          No operators found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
              <div className="border-b border-zinc-800 p-5">
                <h2 className="text-2xl font-black">Recent Fiscal Documents</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Includes operator passenger receipts and K-BUS platform commission invoices.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] border-collapse text-left">
                  <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Operator</th>
                      <th className="px-4 py-3">Booking</th>
                      <th className="px-4 py-3">Passenger</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Seller</th>
                      <th className="px-4 py-3">Buyer</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Invoice</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recentDocuments.map((document) => (
                      <tr
                        key={document.id}
                        className="border-t border-zinc-800 text-sm text-zinc-200"
                      >
                        <td className="px-4 py-4 text-zinc-400">
                          {formatDate(document.createdAt)}
                        </td>
                        <td className="px-4 py-4 font-semibold">
                          {document.operatorName}
                        </td>
                        <td className="px-4 py-4">{document.bookingRef}</td>
                        <td className="px-4 py-4">{document.passengerName}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
                            {document.documentType}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-semibold">
                            {document.sellerName}
                          </div>
                          <div className="text-xs text-zinc-500">
                            TIN: {document.sellerTin}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div>{document.buyerName || "N/A"}</div>
                          {document.buyerTin && (
                            <div className="text-xs text-zinc-500">
                              TIN: {document.buyerTin}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 font-bold">
                          {formatRwf(document.grossAmountRwf)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-semibold">
                            {document.mockInvoiceNumber}
                          </div>
                          <div className="text-xs text-zinc-500">
                            Verify: {document.verificationCode}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {data.recentDocuments.length === 0 && (
                      <tr>
                        <td
                          colSpan={9}
                          className="px-4 py-10 text-center text-zinc-400"
                        >
                          No fiscal documents yet. Create passenger bookings first.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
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
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
      <p className="text-sm font-bold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-white">{value}</p>
      <p className="mt-2 text-sm text-zinc-400">{description}</p>
    </div>
  );
}
