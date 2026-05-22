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

type SettlementResponse = {
  operator: {
    id: string;
    legalName: string;
    tradingName: string;
    tin: string;
    status: string;
  };
  summary: {
    grossTicketSalesRwf: number;
    platformCommissionRwf: number;
    operatorPayoutRwf: number;
    passengerReceiptCount: number;
    platformInvoiceCount: number;
    fiscalDocumentCount: number;
  };
  recentDocuments: Array<{
    id: string;
    bookingRef: string;
    passengerName: string;
    documentType: string;
    status: string;
    sellerName: string;
    sellerTin: string;
    buyerName?: string | null;
    buyerTin?: string | null;
    itemName: string;
    grossAmountRwf: number;
    vatAmountRwf: number;
    taxCategory: string;
    platformCommissionRwf?: number | null;
    operatorPayoutRwf?: number | null;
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

export default function OperatorPortalPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [settlement, setSettlement] = useState<SettlementResponse | null>(null);
  const [loadingOperators, setLoadingOperators] = useState(false);
  const [loadingSettlement, setLoadingSettlement] = useState(false);
  const [error, setError] = useState("");

  const selectedOperator = useMemo(
    () => operators.find((operator) => operator.id === selectedOperatorId),
    [operators, selectedOperatorId]
  );

  async function loadOperators() {
    setLoadingOperators(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/operators`);
      const data = await response.json();

      if (!response.ok) {
        setError(JSON.stringify(data));
        return;
      }

      setOperators(data);

      if (data.length > 0 && !selectedOperatorId) {
        setSelectedOperatorId(data[0].id);
      }
    } catch {
      setError("Could not connect to the K-BUS API. Make sure pnpm dev:api is running.");
    } finally {
      setLoadingOperators(false);
    }
  }

  async function loadSettlement(operatorId: string) {
    if (!operatorId) return;

    setLoadingSettlement(true);
    setSettlement(null);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/operators/${operatorId}/settlement`
      );

      const data = await response.json();

      if (!response.ok) {
        setError(JSON.stringify(data));
        return;
      }

      setSettlement(data);
    } catch {
      setError("Could not load settlement data. Check API connection.");
    } finally {
      setLoadingSettlement(false);
    }
  }

  useEffect(() => {
    loadOperators();
  }, []);

  useEffect(() => {
    if (selectedOperatorId) {
      loadSettlement(selectedOperatorId);
    }
  }, [selectedOperatorId]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-300">
              K-BUS Operator Portal
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Settlement Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-slate-300">
              View gross ticket sales, K-BUS platform commission, operator payout,
              and fiscal documents.
            </p>
          </div>

          <button
            onClick={() => selectedOperatorId && loadSettlement(selectedOperatorId)}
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

          {loadingOperators && (
            <p className="mt-3 text-sm text-slate-400">Loading operators...</p>
          )}

          {selectedOperator && (
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <InfoPill label="Legal Name" value={selectedOperator.legalName} />
              <InfoPill label="Trading Name" value={selectedOperator.tradingName} />
              <InfoPill label="TIN" value={selectedOperator.tin} />
              <InfoPill label="Status" value={selectedOperator.status} />
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 p-4 text-red-100">
            {error}
          </div>
        )}

        {loadingSettlement && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-300">
            Loading settlement...
          </div>
        )}

        {settlement && (
          <>
            <div className="grid gap-5 md:grid-cols-3">
              <MetricCard
                label="Gross Ticket Sales"
                value={formatRwf(settlement.summary.grossTicketSalesRwf)}
                description="Total passenger fare collected for this operator"
              />
              <MetricCard
                label="Platform Commission"
                value={formatRwf(settlement.summary.platformCommissionRwf)}
                description="K-BUS service fee invoiced to operator"
              />
              <MetricCard
                label="Operator Payout"
                value={formatRwf(settlement.summary.operatorPayoutRwf)}
                description="Amount payable to operator after commission"
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <MetricCard
                label="Passenger Receipts"
                value={String(settlement.summary.passengerReceiptCount)}
                description="Operator EBM-style receipts issued to passengers"
              />
              <MetricCard
                label="Platform Invoices"
                value={String(settlement.summary.platformInvoiceCount)}
                description="K-BUS commission invoices to operator"
              />
              <MetricCard
                label="Fiscal Documents"
                value={String(settlement.summary.fiscalDocumentCount)}
                description="Total fiscal records in this settlement"
              />
            </div>

            <div className="mt-8 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-xl">
              <div className="border-b border-slate-800 p-5">
                <h2 className="text-2xl font-black">Recent Fiscal Documents</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Passenger receipts and platform commission invoices. Passengers only see
                  the operator receipt details.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] border-collapse text-left">
                  <thead className="bg-slate-950 text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Booking</th>
                      <th className="px-4 py-3">Passenger</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Seller</th>
                      <th className="px-4 py-3">Buyer</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Tax</th>
                      <th className="px-4 py-3">Invoice No.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlement.recentDocuments.map((document) => (
                      <tr
                        key={document.id}
                        className="border-t border-slate-800 text-sm text-slate-200"
                      >
                        <td className="px-4 py-4 text-slate-400">
                          {formatDate(document.createdAt)}
                        </td>
                        <td className="px-4 py-4 font-semibold">
                          {document.bookingRef}
                        </td>
                        <td className="px-4 py-4">{document.passengerName}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold">
                            {document.documentType}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-semibold">{document.sellerName}</div>
                          <div className="text-xs text-slate-500">
                            TIN: {document.sellerTin}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div>{document.buyerName || "N/A"}</div>
                          {document.buyerTin && (
                            <div className="text-xs text-slate-500">
                              TIN: {document.buyerTin}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 font-bold">
                          {formatRwf(document.grossAmountRwf)}
                        </td>
                        <td className="px-4 py-4">{document.taxCategory}</td>
                        <td className="px-4 py-4">
                          <div className="font-semibold">
                            {document.mockInvoiceNumber}
                          </div>
                          <div className="text-xs text-slate-500">
                            Verify: {document.verificationCode}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {settlement.recentDocuments.length === 0 && (
                      <tr>
                        <td
                          colSpan={9}
                          className="px-4 py-10 text-center text-slate-400"
                        >
                          No fiscal documents yet. Create a passenger booking first.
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
