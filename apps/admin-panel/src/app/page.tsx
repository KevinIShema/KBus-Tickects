"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Button,
  Field,
  MetricCard,
  Panel,
  SelectField,
  TabButton
} from "../components/ui";
import { useRouter } from 'next/navigation'; 

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";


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
  ruraLicenseNo?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  status: string;
  commissionRate?: string | null;
  createdAt: string;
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
    tripCount: number;
    confirmedTicketCount: number;

    driverCount: number;
    tripStaffCount: number;
    adminCount: number;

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


    officialReceiptNumber?: string | null;
    externalFiscalRef?: string | null;
    fiscalQrCode?: string | null;
    verificationUrl?: string | null;
    issuedAt?: string | null;
    failureReason?: string | null;

    rawRequest?: unknown;
    rawResponse?: unknown;
  }>;
};

type AdminTab =
  | "OVERVIEW"
  | "OPERATORS"
  | "STAFF"
  | "NOTIFICATIONS"
  | "AUDIT"
  | "FISCAL"
  | "STOP_REQUESTS"
  | "COMMISSION_INVOICES"
  | "ACCOUNT";

type DashboardView = "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM";

type AuditLog = {
  id: string;
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: unknown;
  createdAt: string;
};

type NotificationLog = {
  id: string;
  channel: string;
  provider: string;
  recipient: string;
  subject?: string | null;
  message: string;
  status: string;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: unknown;
  createdAt: string;
};

type AdminUser = {
  id: string;
  fullName?: string | null;
  phoneNumber: string;
  email?: string | null;
  role: string;
  operatorId?: string | null;
  isActive: boolean;
  createdAt: string;
  operator?: {
    id: string;
    tradingName: string;
    legalName: string;
  } | null;
};


type CommissionInvoicePeriodType =
  | "DAILY"
  | "WEEKLY"
  | "MONTHLY"
  | "CUSTOM";

type CommissionInvoiceStatus =
  | "DRAFT"
  | "ISSUED"
  | "SENT"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE"
  | "CANCELLED";

type CommissionInvoiceTripBreakdown = {
  tripId: string;
  route: string;
  departureTime: string;
  busPlateNumber: string;
  ticketCount: number;
  passengerCount: number;
  priceRwf: number;
  grossSalesRwf: number;
  commissionAmountRwf: number;
  operatorNetRwf: number;
};

type CommissionInvoicePreview = {
  operator: {
    id: string;
    legalName: string;
    tradingName: string;
    tin: string;
    phoneNumber?: string | null;
    email?: string | null;
    status: string;
    commissionRate?: string | number | null;
  };

  periodType: CommissionInvoicePeriodType;
  periodStart: string;
  periodEnd: string;

  tripCount: number;
  bookingCount: number;
  ticketCount: number;
  passengerCount: number;

  grossSalesRwf: number;
  refundedSalesRwf: number;
  netSalesRwf: number;

  commissionRate: number;
  commissionAmountRwf: number;
  operatorNetRwf: number;

  candidateSaleCount: number;
  eligibleSaleCount: number;
  excludedAlreadyInvoicedCount: number;

  tripBreakdown: CommissionInvoiceTripBreakdown[];
};

type CommissionPaymentItem = {
  id: string;
  amountRwf: number;
  method: string;
  reference?: string | null;
  notes?: string | null;
  receivedAt: string;
  createdAt: string;
};

type AdminCommissionInvoice = {
  id: string;
  operatorId: string;
  invoiceNumber: string;

  periodType: CommissionInvoicePeriodType;
  periodStart: string;
  periodEnd: string;
  dueDate?: string | null;

  grossSalesRwf: number;
  refundedSalesRwf: number;
  netSalesRwf: number;

  ticketCount: number;
  refundedTicketCount: number;

  commissionRate: string | number;
  commissionAmountRwf: number;
  amountPaidRwf: number;
  outstandingAmountRwf: number;

  status: CommissionInvoiceStatus;
  notes?: string | null;

  issuedAt?: string | null;
  sentAt?: string | null;
  paidAt?: string | null;

  createdAt: string;
  updatedAt: string;

  operator: {
    id: string;
    legalName: string;
    tradingName: string;
    tin: string;
    phoneNumber?: string | null;
    email?: string | null;
  };

  payments: CommissionPaymentItem[];

  _count: {
    lines: number;
  };
};

type AdminCommissionInvoiceListResponse = {
  summary: {
    invoiceCount: number;
    overdueCount: number;
    totalCommissionRwf: number;
    totalCollectedRwf: number;
    totalOutstandingRwf: number;
  };

  invoices: AdminCommissionInvoice[];
};




function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}


function getDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodayDateInputValue() {
  return getDateInputValue(new Date());
}

function getDateRangeForView(view: DashboardView) {
  const now = new Date();

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (view === "WEEKLY") {
    const day = start.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;

    start.setDate(start.getDate() + diffToMonday);

    end.setTime(start.getTime());
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
  }

  if (view === "MONTHLY") {
    start.setDate(1);

    end.setMonth(start.getMonth() + 1);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
  }

  // console.log("VIEW", view);
  // console.log("FROM", getDateInputValue(start));
  // console.log("TO", getDateInputValue(end));

  return {
    from: getDateInputValue(start),
    to: getDateInputValue(end)
  };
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

export interface StaffInvitation {
  id: string;
  email: string;
  phoneNumber?: string;
  fullName?: string;
  role: string;
  status: string;
  operatorId?: string;
  expiresAt: string;
  createdAt: string;
}


export default function AdminPage() {
  const [email, setEmail] = useState("admin@example.test");
  const [password, setPassword] = useState("password123");
  const router = useRouter();

  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<AdminSettlementOverview | null>(null);

  const [operators, setOperators] = useState<Operator[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [fiscalDocuments, setFiscalDocuments] = useState<AdminSettlementOverview["recentDocuments"]>([]);

  const [creatingOperator, setCreatingOperator] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);


  const [operatorFilter, setOperatorFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [auditFilter, setAuditFilter] = useState("");
  const [auditActionFilter, setAuditActionFilter] = useState("");
  const [notificationFilter, setNotificationFilter] = useState("");
  const [fiscalDocumentFilter, setFiscalDocumentFilter] = useState("");
  

  const [selectedOperatorId, setSelectedOperatorId] = useState<string | null>(null);
  const [stopRequests, setStopRequests] = useState<any[]>([]);
  const [stopRequestStatusFilter, setStopRequestStatusFilter] =
  useState("PENDING");

  const [editingOperatorId, setEditingOperatorId] =
    useState<string | null>(null);

  const [operatorEditForm, setOperatorEditForm] = useState({
    legalName: "",
    tradingName: "",
    tin: "",
    ruraLicenseNo: "",
    phoneNumber: "",
    email: ""
  });



  const [commissionInvoices, setCommissionInvoices] =
    useState<AdminCommissionInvoice[]>([]);

  const [commissionInvoiceSummary, setCommissionInvoiceSummary] =
    useState<AdminCommissionInvoiceListResponse["summary"]>({
      invoiceCount: 0,
      overdueCount: 0,
      totalCommissionRwf: 0,
      totalCollectedRwf: 0,
      totalOutstandingRwf: 0
    });

  const [commissionInvoicePreview, setCommissionInvoicePreview] =
    useState<CommissionInvoicePreview | null>(null);

  const [commissionInvoiceLoading, setCommissionInvoiceLoading] =
    useState(false);

  const [commissionInvoiceIssuing, setCommissionInvoiceIssuing] =
    useState(false);

  const [commissionInvoiceFilter, setCommissionInvoiceFilter] =
    useState("");

  const [commissionInvoiceStatusFilter, setCommissionInvoiceStatusFilter] =
    useState("");

  const [commissionInvoiceForm, setCommissionInvoiceForm] = useState({
    operatorId: "",
    periodType: "MONTHLY" as CommissionInvoicePeriodType,
    periodStart: "",
    periodEnd: "",
    dueDate: "",
    sendEmail: false,
    notes: ""
  });



  const [commissionInvoicePaymentId, setCommissionInvoicePaymentId] =
    useState<string | null>(null);

  const [commissionPaymentForm, setCommissionPaymentForm] = useState({
    amountRwf: "",
    method: "MTN_MOMO",
    reference: "",
    notes: "",
    receivedAt: ""
  });


  function addDaysToDateValue(value: string, numberOfDays: number) {
    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + numberOfDays);

    return getDateInputValue(date);
  }

  function getCommissionInvoiceStatusClass(
    status: CommissionInvoiceStatus
  ) {
    if (status === "PAID") {
      return "bg-emerald-900 text-emerald-100";
    }

    if (status === "OVERDUE") {
      return "bg-red-900 text-red-100";
    }

    if (status === "PARTIALLY_PAID") {
      return "bg-blue-900 text-blue-100";
    }

    if (status === "CANCELLED") {
      return "bg-zinc-700 text-zinc-300";
    }

    if (status === "DRAFT") {
      return "bg-zinc-800 text-zinc-200";
    }

    return "bg-amber-900 text-amber-100";
  }





  const [operatorAdminInvite, setOperatorAdminInvite] = useState({
    operatorId: "",
    fullName: "",
    email: "",
    phoneNumber: ""
  });


  const [editingStopRequestId, setEditingStopRequestId] = useState<string | null>(null);

  const [stopApprovalForm, setStopApprovalForm] = useState({
    canonicalName: "",
    displayName: "",
    shortCode: "",
    province: "",
    district: "",
    type: "TOWN",
    aliases: "",
    adminNote: ""
  });




  const [operatorInviteLink, setOperatorInviteLink] = useState("");
  const [latestInviteLink, setLatestInviteLink] = useState("");



  const [invitations, setInvitations] = useState<any[]>([]);
  const [invitationFilter, setInvitationFilter] = useState("");

  const filteredInvitations = invitations.filter((invite) =>
    JSON.stringify(invite).toLowerCase().includes(invitationFilter.toLowerCase())
  );

  // Load all staff invitations (Platform Admin)
  async function loadInvitations(accessToken = token) {
    if (!accessToken) return;

    setError("");
    setMessage("");

    try {
      const result = await requestJson<StaffInvitation[]>(
        "/api/admin/invitations",
        undefined,
        accessToken
      );
      
      setInvitations(result);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Could not load invitations."
      );
    }
  }


  // Revoke a staff invitation (Platform Admin)
  async function revokeInvitation(inviteId: string, accessToken = token) {
    if (!accessToken) return;

    setError("");
    setMessage("");

    try {
      await requestJson(
        `/api/admin/invitations/${inviteId}/revoke`,
        { method: "POST" },
        accessToken
      );

      setMessage("Invitation revoked successfully.");
      await loadInvitations(accessToken);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Could not revoke invitation."
      );
    }
  }

  // Load on mount
  useEffect(() => {
    if (token) {
      loadInvitations(token);
    }
  }, [token]);









  const [activeTab, setActiveTab] = useState<AdminTab>("OVERVIEW");

  const [dashboardView, setDashboardView] = useState<DashboardView>("DAILY");

  const defaultDailyRange = getDateRangeForView("DAILY");

  const [dashboardFromDate, setDashboardFromDate] = useState(
    defaultDailyRange.from
  );

  const [dashboardToDate, setDashboardToDate] = useState(
    defaultDailyRange.to
  );


  const selectedOperator =
    data?.byOperator.find(
      (item) => item.operator.id === selectedOperatorId
    ) || null;
  

  const filteredStopRequests = stopRequests.filter(
    (request) => request.status === stopRequestStatusFilter
  );



  const [operatorForm, setOperatorForm] = useState({
    legalName: "Akagera Mobility Ltd",
    tradingName: "Akagera Mobility",
    tin: "100000001",
    ruraLicenseNo: "TEST-RURA-1001",
    phoneNumber: "0788001001",
    email: "operator1001@example.test"
  });

  const [userForm, setUserForm] = useState({
    fullName: "Test Driver",
    phoneNumber: "0788555001",
    email: "driver001@example.test",
    password: "password123",
    role: "DRIVER",
    operatorId: ""
  });





  useEffect(() => {
    const period = getCommissionInvoicePeriod("MONTHLY");

    setCommissionInvoiceForm((current) => ({
      ...current,
      periodStart: current.periodStart || period.start,
      periodEnd: current.periodEnd || period.end,
      dueDate:
        current.dueDate ||
        addDaysToDateValue(period.end, 7)
    }));
  }, []);


  useEffect(() => {
    const firstApprovedOperator = operators.find(
      (operator) => operator.status === "APPROVED"
    );

    if (!firstApprovedOperator) {
      return;
    }

    setCommissionInvoiceForm((current) => {
      if (current.operatorId) {
        return current;
      }

      return {
        ...current,
        operatorId: firstApprovedOperator.id
      };
    });
  }, [operators]);




  useEffect(() => {
    if (
      token &&
      activeTab === "COMMISSION_INVOICES"
    ) {
      loadCommissionInvoices(token);
    }
  }, [token, activeTab]);








    // 1. Restore token + user
  useEffect(() => {
    const savedToken = localStorage.getItem("kbus_admin_token");
    const savedUser = localStorage.getItem("kbus_admin_user");

    if (savedToken) setToken(savedToken);
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // 2. Load dashboard overview when token or dates change
  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token, dashboardFromDate, dashboardToDate]);



  useEffect(() => {
    if (!token) return;

    loadStopRequests();
  }, [token]);

  // 3. Load invitations ONCE
  useEffect(() => {
    loadInvitations();
  }, []);

  // 4. Auto-clear messages
  useEffect(() => {
    if (!message && !error) return;

    const timeout = window.setTimeout(() => {
      setMessage("");
      setError("");
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [message, error]);










  function getDateOnlyValue(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }



  function getCommissionInvoicePeriod(
    periodType: CommissionInvoicePeriodType,
    selectedDate = new Date()
  ) {
    const start = new Date(selectedDate);
    const end = new Date(selectedDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    if (periodType === "DAILY") {
      return {
        start: getDateOnlyValue(start),
        end: getDateOnlyValue(end)
      };
    }

    if (periodType === "WEEKLY") {
      const day = start.getDay();
      const distanceToMonday = day === 0 ? -6 : 1 - day;

      start.setDate(start.getDate() + distanceToMonday);

      end.setTime(start.getTime());
      end.setDate(start.getDate() + 6);

      return {
        start: getDateOnlyValue(start),
        end: getDateOnlyValue(end)
      };
    }

    if (periodType === "MONTHLY") {
      start.setDate(1);

      end.setMonth(start.getMonth() + 1);
      end.setDate(0);

      return {
        start: getDateOnlyValue(start),
        end: getDateOnlyValue(end)
      };
    }

    return {
      start: getDateOnlyValue(start),
      end: getDateOnlyValue(end)
    };
  }




  function changeDashboardView(view: DashboardView) {
    setDashboardView(view);

    if (view !== "CUSTOM") {
      const range = getDateRangeForView(view);
      setDashboardFromDate(range.from);
      setDashboardToDate(range.to);
    }
  }


  function changeCommissionInvoicePeriod(
    periodType: CommissionInvoicePeriodType
  ) {
    const period = getCommissionInvoicePeriod(periodType);

    setCommissionInvoiceForm((current) => ({
      ...current,
      periodType,
      periodStart: period.start,
      periodEnd: period.end,
      dueDate: addDaysToDateValue(period.end, 7)
    }));

    setCommissionInvoicePreview(null);
  }




  async function changePassword() {
    if (!token) return;

    if (!currentPassword.trim()) {
      setError("Enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match.");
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
      setConfirmNewPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change password.");
    } finally {
      setChangingPassword(false);
    }
  }



  async function createOperatorAdminInvitation() {
    if (!token) return;

    if (!operatorAdminInvite.operatorId) {
      setError("Select an operator first.");
      return;
    }

    setError("");
    setMessage("");

    try {
      const result = await requestJson<{
        inviteLink: string;
      }>(
        `/api/admin/operators/${operatorAdminInvite.operatorId}/invitations`,
        {
          method: "POST",
          body: JSON.stringify({
            fullName: operatorAdminInvite.fullName,
            email: operatorAdminInvite.email,
            phoneNumber: operatorAdminInvite.phoneNumber
          })
        }
      );

      setOperatorInviteLink(result.inviteLink);

      setMessage("Operator admin invitation created.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create operator admin invitation."
      );
    }
  }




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

    const result = await response.json();

    if (response.status === 401 || response.status === 403) {
      handleExpiredSession();
      throw new Error("AUTH_EXPIRED");
    }
    

    if (!response.ok) {
      throw new Error(getReadableApiError(result));
    }

    return result as T;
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



  async function saveOperatorChanges(operatorId: string) {
    if (!token) return;

    try {
      await requestJson(
        `/api/operators/${operatorId}`,
        {
          method: "PATCH",
          body: JSON.stringify(operatorEditForm)
        },
        token
      );

      setMessage("Operator updated.");

      setEditingOperatorId(null);

      await loadOverview();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update operator."
      );
    }
  }
  


   // function helper of the audit logs 

  function getAuditActor(log: AuditLog) {
    const metadata = log.metadata as {
      actor?: {
        name?: string | null;
        email?: string | null;
        role?: string | null;
        operatorName?: string | null;
      };
    } | null;

    return metadata?.actor;
  }

  function getAuditMetadataWithoutActor(log: AuditLog) {
    const metadata = (log.metadata || {}) as Record<string, unknown>;

    const { actor, ...rest } = metadata;

    return rest;
  }


  function getAuditMetadataRecord(log: AuditLog) {
    return (log.metadata || {}) as Record<string, unknown>;
  }

  function getAuditTextValue(value: unknown) {
    if (value === null || value === undefined || value === "") {
      return "N/A";
    }

    if (value instanceof Date) {
      return formatDate(value.toISOString());
    }

    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }

    return JSON.stringify(value);
  }

  function getAuditActorLabel(log: AuditLog) {
    const actor = getAuditActor(log);

    if (!actor) {
      return log.actorUserId || "System / Unknown";
    }

    return [
      actor.name || "Unknown user",
      actor.email || "",
      actor.role || "",
      actor.operatorName || ""
    ]
      .filter(Boolean)
      .join(" · ");
  }

  function isTripAuditAction(action: string) {
    return [
      "TRIP_CREATED",
      "TRIP_UPDATED",
      "TRIP_CLOSED",
      "TRIP_CANCELLED",
      "TRIP_BUS_CHANGED"
    ].includes(action);
  }

  function getTripAuditTitle(log: AuditLog) {
    if (log.action === "TRIP_CREATED") return "Trip created";
    if (log.action === "TRIP_UPDATED") return "Trip updated";
    if (log.action === "TRIP_CLOSED") return "Trip closed";
    if (log.action === "TRIP_CANCELLED") return "Trip cancelled";
    if (log.action === "TRIP_BUS_CHANGED") return "Trip bus changed";
    return log.action;
  }





  const filteredCommissionInvoices = useMemo(() => {
    const search =
      commissionInvoiceFilter.trim().toLowerCase();

    return commissionInvoices.filter((invoice) => {
      const matchesStatus =
        !commissionInvoiceStatusFilter ||
        invoice.status ===
          commissionInvoiceStatusFilter;

      const matchesSearch =
        !search ||
        [
          invoice.invoiceNumber,
          invoice.operator.tradingName,
          invoice.operator.legalName,
          invoice.operator.tin,
          invoice.status,
          invoice.periodType,
          invoice.periodStart,
          invoice.periodEnd,
          invoice.dueDate || "",
          String(invoice.grossSalesRwf),
          String(invoice.commissionAmountRwf),
          String(invoice.outstandingAmountRwf)
        ]
          .join(" ")
          .toLowerCase()
          .includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [
    commissionInvoices,
    commissionInvoiceFilter,
    commissionInvoiceStatusFilter
  ]);







  const filteredOperators = useMemo(() => {
  const search = operatorFilter.trim().toLowerCase();

  if (!search) return operators;

  return operators.filter((operator) =>
    [
      operator.legalName,
      operator.tradingName,
      operator.tin,
      operator.status,
      operator.ruraLicenseNo || "",
      operator.email || "",
      operator.phoneNumber || ""
    ]
      .join(" ")
      .toLowerCase()
      .includes(search)
  );
}, [operators, operatorFilter]);

const filteredAdminUsers = useMemo(() => {
  const search = userFilter.trim().toLowerCase();

  if (!search) return adminUsers;

  return adminUsers.filter((staffUser) =>
    [
      staffUser.fullName || "",
      staffUser.email || "",
      staffUser.phoneNumber,
      staffUser.role,
      staffUser.operatorId || "",
      staffUser.operator?.tradingName || "",
      staffUser.operator?.legalName || "",
      staffUser.isActive ? "active" : "inactive"
    ]
      .join(" ")
      .toLowerCase()
      .includes(search)
  );
}, [adminUsers, userFilter]);

const auditActionOptions = useMemo(() => {
  const actions = Array.from(new Set(auditLogs.map((log) => log.action))).sort();

  return [
    { label: "All actions", value: "" },
    ...actions.map((action) => ({
      label: action,
      value: action
    }))
  ];
}, [auditLogs]);

const filteredAuditLogs = useMemo(() => {
  const search = auditFilter.trim().toLowerCase();

  return auditLogs.filter((log) => {
    const actor = getAuditActor(log);

    const matchesAction =
      !auditActionFilter || log.action === auditActionFilter;

    const matchesSearch =
      !search ||
      [
        log.action,
        log.entityType,
        log.entityId || "",
        log.actorUserId || "",
        actor?.name || "",
        actor?.email || "",
        actor?.role || "",
        actor?.operatorName || "",
        getAuditActorLabel(log),
        getTripAuditTitle(log),
        JSON.stringify(getAuditMetadataWithoutActor(log))
      ]
        .join(" ")
        .toLowerCase()
        .includes(search);

    return matchesAction && matchesSearch;
  });
}, [auditLogs, auditFilter, auditActionFilter]);

const filteredNotifications = useMemo(() => {
  const search = notificationFilter.trim().toLowerCase();

  if (!search) return notifications;

  return notifications.filter((notification) =>
    [
      notification.channel,
      notification.provider,
      notification.recipient,
      notification.subject || "",
      notification.message,
      notification.status,
      notification.entityType || "",
      notification.entityId || ""
    ]
      .join(" ")
      .toLowerCase()
      .includes(search)
  );
}, [notifications, notificationFilter]);



const filteredFiscalDocuments = useMemo(() => {
  const documents = data?.recentDocuments || [];
  const search = fiscalDocumentFilter.trim().toLowerCase();

  if (!search) return documents;

  return documents.filter((document) =>
    [
      document.operatorName,
      document.bookingRef,
      document.passengerName,
      document.documentType,
      document.status,
      document.sellerName,
      document.sellerTin,
      document.buyerName || "",
      document.buyerTin || "",
      document.grossAmountRwf.toString(),
      document.vatAmountRwf.toString(),
      document.taxCategory,
      document.mockInvoiceNumber,
      document.verificationCode,
      document.officialReceiptNumber || "",
      document.externalFiscalRef || "",
      document.failureReason || "",
      document.mockInvoiceNumber || "",
      document.verificationCode || "",
      document.status || "",
      formatDate(document.createdAt)
    ]
      .join(" ")
      .toLowerCase()
      .includes(search)
  );
}, [data?.recentDocuments, fiscalDocumentFilter]);

  function logout() {
    localStorage.removeItem("kbus_admin_token");
    localStorage.removeItem("kbus_admin_user");

    setToken("");
    setUser(null);
    setData(null);
    setOperators([]);
    setAdminUsers([]);
    setAuditLogs([]);
    setNotifications([]);
    setFiscalDocuments([]);
    setError("");
  }

  function handleExpiredSession() {
    logout();
  }

  async function loadOverview(accessToken = token) {
    if (!accessToken) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const params = new URLSearchParams({
        from: dashboardFromDate,
        to: dashboardToDate
      });

      const result = await requestJson<AdminSettlementOverview>(
        `/api/admin/settlements/overview?${params.toString()}`,
        undefined,
        accessToken
      );


      setData(result);

      await Promise.all([
        loadOperators(accessToken),
        loadAuditLogs(accessToken),
        loadAdminUsers(accessToken),
        loadNotifications(accessToken)
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load admin overview.";

      if (message === "AUTH_EXPIRED") {
        return;
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function loadStopRequests(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<any[]>(
        "/api/admin/stop-requests",
        undefined,
        accessToken
      );

      setStopRequests(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load stop requests."
      );
    }
  }



  async function approveStopRequest(
    id: string,
    payload: {
      canonicalName: string;
      displayName: string;
      shortCode?: string;
      province: string;
      district?: string;
      type: string;
      aliases?: string[];
      adminNote?: string;
    }
  ) {
    try {
      await requestJson(
        `/api/admin/stop-requests/${id}/approve`,
        {
          method: "PATCH",
          body: JSON.stringify(payload)
        },
        token
      );

      setEditingStopRequestId(null);

      setMessage("Stop request approved.");

      await loadStopRequests();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to approve stop request."
      );
    }
  }


  async function rejectStopRequest(id: string) {
    try {
      await requestJson(
        `/api/admin/stop-requests/${id}/reject`,
        {
          method: "PATCH",
          body: JSON.stringify({})
        },
        token
      );

      setMessage("Stop request rejected.");

      await loadStopRequests();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to reject stop request."
      );
    }
  }







  async function loadOperators(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<Operator[]>(
        "/api/operators",
        undefined,
        accessToken
      );

      setOperators(result);
    } catch (err) {
      if (err instanceof Error && err.message === "AUTH_EXPIRED") {
        return;
      }

      setError(err instanceof Error ? err.message : "Could not load operators.");
    }
  }
  

  
  async function loadAuditLogs(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<AuditLog[]>(
        "/api/audit-logs",
        undefined,
        accessToken
      );

      setAuditLogs(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load audit logs.");
    }
  }

  async function loadAdminUsers(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<AdminUser[]>(
        "/api/admin/users",
        undefined,
        accessToken
      );

      setAdminUsers(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.");
    }
  }

  async function loadNotifications(accessToken = token) {
    if (!accessToken) return;

    try {
      const result = await requestJson<NotificationLog[]>(
        "/api/admin/notifications",
        undefined,
        accessToken
      );

      setNotifications(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load notifications."
      );
    }
  }


  async function loadCommissionInvoices(accessToken = token) {
    if (!accessToken) return;

    setCommissionInvoiceLoading(true);

    try {
      const result =
        await requestJson<AdminCommissionInvoiceListResponse>(
          "/api/admin/commission-invoices",
          undefined,
          accessToken
        );

      setCommissionInvoices(result.invoices);
      setCommissionInvoiceSummary(result.summary);
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "AUTH_EXPIRED"
      ) {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Could not load commission invoices."
      );
    } finally {
      setCommissionInvoiceLoading(false);
    }
  }


  async function previewCommissionInvoice() {
    if (!token) return;

    if (!commissionInvoiceForm.operatorId) {
      setError("Select an operator.");
      return;
    }

    if (
      !commissionInvoiceForm.periodStart ||
      !commissionInvoiceForm.periodEnd
    ) {
      setError("Select the invoice period.");
      return;
    }

    setCommissionInvoiceLoading(true);
    setError("");
    setMessage("");
    setCommissionInvoicePreview(null);

    try {
      const result =
        await requestJson<CommissionInvoicePreview>(
          "/api/admin/commission-invoices/preview",
          {
            method: "POST",
            body: JSON.stringify({
              operatorId:
                commissionInvoiceForm.operatorId,
              periodType:
                commissionInvoiceForm.periodType,
              periodStart:
                commissionInvoiceForm.periodStart,
              periodEnd:
                commissionInvoiceForm.periodEnd
            })
          },
          token
        );

      setCommissionInvoicePreview(result);

      if (result.eligibleSaleCount === 0) {
        setMessage(
          "No uninvoiced successful ticket sales were found for this period."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not preview commission invoice."
      );
    } finally {
      setCommissionInvoiceLoading(false);
    }
  }



  async function issueCommissionInvoice() {
    if (!token || !commissionInvoicePreview) return;

    if (
      commissionInvoicePreview.eligibleSaleCount === 0
    ) {
      setError(
        "This preview has no eligible sales to invoice."
      );
      return;
    }

    if (!commissionInvoiceForm.dueDate) {
      setError("Select an invoice due date.");
      return;
    }

    const confirmed = window.confirm(
      `Issue a commission invoice to ${
        commissionInvoicePreview.operator.tradingName
      } for ${formatRwf(
        commissionInvoicePreview.commissionAmountRwf
      )}?`
    );

    if (!confirmed) return;

    setCommissionInvoiceIssuing(true);
    setError("");
    setMessage("");

    try {
      const invoice =
        await requestJson<AdminCommissionInvoice>(
          "/api/admin/commission-invoices/issue",
          {
            method: "POST",
            body: JSON.stringify({
              operatorId:
                commissionInvoiceForm.operatorId,
              periodType:
                commissionInvoiceForm.periodType,
              periodStart:
                commissionInvoiceForm.periodStart,
              periodEnd:
                commissionInvoiceForm.periodEnd,
              dueDate:
                commissionInvoiceForm.dueDate,
              sendEmail:
                commissionInvoiceForm.sendEmail,
              notes:
                commissionInvoiceForm.notes.trim() ||
                undefined
            })
          },
          token
        );

      setMessage(
        `Invoice ${invoice.invoiceNumber} issued successfully.`
      );

      setCommissionInvoicePreview(null);

      setCommissionInvoiceForm((current) => ({
        ...current,
        sendEmail: false,
        notes: ""
      }));

      await Promise.all([
        loadCommissionInvoices(token),
        loadNotifications(token),
        loadAuditLogs(token)
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not issue commission invoice."
      );
    } finally {
      setCommissionInvoiceIssuing(false);
    }
  }



  function openCommissionInvoicePayment(
    invoice: AdminCommissionInvoice
  ) {
    setCommissionInvoicePaymentId(invoice.id);

    setCommissionPaymentForm({
      amountRwf: String(
        invoice.outstandingAmountRwf
      ),
      method: "MTN_MOMO",
      reference: "",
      notes: "",
      receivedAt: ""
    });
  }


  async function recordCommissionInvoicePayment(
    invoiceId: string
  ) {
    if (!token) return;

    const amountRwf = Number(
      commissionPaymentForm.amountRwf
    );

    if (
      !Number.isInteger(amountRwf) ||
      amountRwf <= 0
    ) {
      setError(
        "Payment amount must be a whole number greater than zero."
      );
      return;
    }

    if (
      !commissionPaymentForm.reference.trim()
    ) {
      setError(
        "Enter the MoMo, bank, cash, or manual payment reference."
      );
      return;
    }

    setCommissionInvoiceLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(
        `/api/admin/commission-invoices/${invoiceId}/payments`,
        {
          method: "POST",
          body: JSON.stringify({
            amountRwf,
            method: commissionPaymentForm.method,
            reference:
              commissionPaymentForm.reference.trim(),
            notes:
              commissionPaymentForm.notes.trim() ||
              undefined,
            receivedAt:
              commissionPaymentForm.receivedAt
                ? new Date(
                    commissionPaymentForm.receivedAt
                  ).toISOString()
                : undefined
          })
        },
        token
      );

      setMessage(
        "Commission payment recorded successfully."
      );

      setCommissionInvoicePaymentId(null);

      setCommissionPaymentForm({
        amountRwf: "",
        method: "MTN_MOMO",
        reference: "",
        notes: "",
        receivedAt: ""
      });

      await Promise.all([
        loadCommissionInvoices(token),
        loadAuditLogs(token)
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not record commission payment."
      );
    } finally {
      setCommissionInvoiceLoading(false);
    }
  }


  async function cancelCommissionInvoice(
    invoice: AdminCommissionInvoice
  ) {
    if (!token) return;

    const reason = window.prompt(
      `Why are you cancelling invoice ${invoice.invoiceNumber}?`
    );

    if (!reason || reason.trim().length < 3) {
      return;
    }

    setCommissionInvoiceLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(
        `/api/admin/commission-invoices/${invoice.id}/cancel`,
        {
          method: "PATCH",
          body: JSON.stringify({
            reason: reason.trim()
          })
        },
        token
      );

      setMessage(
        `Invoice ${invoice.invoiceNumber} cancelled.`
      );

      await Promise.all([
        loadCommissionInvoices(token),
        loadAuditLogs(token)
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not cancel commission invoice."
      );
    } finally {
      setCommissionInvoiceLoading(false);
    }
  }










  async function createOperator() {
    if (!token) return;

    setCreatingOperator(true);
    setError("");

    try {
      await requestJson("/api/operators", {
        method: "POST",
        body: JSON.stringify({
          legalName: operatorForm.legalName,
          tradingName: operatorForm.tradingName,
          tin: operatorForm.tin,
          ruraLicenseNo: operatorForm.ruraLicenseNo,
          phoneNumber: operatorForm.phoneNumber,
          email: operatorForm.email
        })
      });

      await loadOverview();
      setActiveTab("OPERATORS");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create operator.");
    } finally {
      setCreatingOperator(false);
    }
  }

  async function updateOperatorStatus(operatorId: string, status: string) {
    if (!token) return;

    setError("");

    try {
      await requestJson(`/api/operators/${operatorId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status
        })
      });


      await loadOverview();
      setActiveTab("OPERATORS");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update operator status."
      );
    }
  }

  

  async function createAdminUser() {
    if (!token) return;

    setCreatingUser(true);
    setError("");

    try {
      await requestJson("/api/admin/users", {
        method: "POST",
        body: JSON.stringify({
          fullName: userForm.fullName,
          phoneNumber: userForm.phoneNumber,
          email: userForm.email,
          password: userForm.password,
          role: userForm.role,
          operatorId:
            userForm.role === "PLATFORM_ADMIN" ? undefined : userForm.operatorId
        })
      });

      await loadAdminUsers();
      await loadAuditLogs();
      setActiveTab("STAFF");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create user.");
    } finally {
      setCreatingUser(false);
    }
  }

  async function updateAdminUserStatus(userId: string, isActive: boolean) {
    if (!token) return;

    setError("");

    try {
      await requestJson(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive
        })
      });

      await loadAdminUsers();
      await loadAuditLogs();
      setActiveTab("STAFF");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update user status."
      );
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

            <div className="mt-6">
              <Button fullWidth onClick={login} disabled={loggingIn}>
                {loggingIn ? "Logging in..." : "Login"}
              </Button>
               

            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Forgot Password?
              </button>
            </div>


            </div>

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
              Platform Dashboard
            </h1>

            <p className="mt-2 max-w-3xl text-zinc-300">
              Logged in as {user.fullName || user.email} · {user.role}
            </p>
          </div>

          <div className="flex gap-3">
            <Button onClick={() => loadOverview()}>Refresh</Button>

            <Button variant="secondary" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>

        {(message || error) && (
  <div className="fixed right-6 top-6 z-50 w-[calc(100%-3rem)] max-w-xl">
    <div
      className={`rounded-2xl border p-4 text-sm font-bold shadow-2xl ${
        error
          ? "border-red-700 bg-red-950 text-red-100"
          : "border-emerald-700 bg-emerald-950 text-emerald-100"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <p>{error || message}</p>

        <button
          type="button"
          onClick={() => {
            setMessage("");
            setError("");
          }}
          className="rounded-lg px-2 text-lg leading-none text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Close notification"
        >
          ×
        </button>
      </div>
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
            label="Operators"
            active={activeTab === "OPERATORS"}
            onClick={() => setActiveTab("OPERATORS")}
          />

          <TabButton
            label="Staff Users"
            active={activeTab === "STAFF"}
            onClick={() => setActiveTab("STAFF")}
          />

          <TabButton
            label="Notifications"
            active={activeTab === "NOTIFICATIONS"}
            onClick={() => setActiveTab("NOTIFICATIONS")}
          />

          <TabButton
            label="Stop Requests"
            active={activeTab === "STOP_REQUESTS"}
            onClick={() => setActiveTab("STOP_REQUESTS")}
          />

          <TabButton
            label="Audit Logs"
            active={activeTab === "AUDIT"}
            onClick={() => setActiveTab("AUDIT")}
          />

          <TabButton
            label="Fiscal Documents"
            active={activeTab === "FISCAL"}
            onClick={() => setActiveTab("FISCAL")}
          />

          <TabButton
            label="Commission Invoices"
            active={activeTab === "COMMISSION_INVOICES"}
            onClick={() => setActiveTab("COMMISSION_INVOICES")}
          />

          <TabButton
            label="Account"
            active={activeTab === "ACCOUNT"}
            onClick={() => setActiveTab("ACCOUNT")}
          />



        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 p-4 text-red-100">
            {error}
          </div>
        )}

        {loading && (
          <div className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-300">
            Loading platform dashboard...
          </div>
        )}

        {data && activeTab === "OVERVIEW" && (
          <>


          <div className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.25em] text-emerald-300">
                  Dashboard Period
                </p>

                <p className="mt-1 text-sm text-zinc-400">
                  Filter platform settlement overview by day, week, month, or custom date range.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["DAILY", "WEEKLY", "MONTHLY", "CUSTOM"] as DashboardView[]).map(
                  (view) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => changeDashboardView(view)}
                      className={`rounded-xl px-4 py-2 text-xs font-black ${
                        dashboardView === view
                          ? "bg-emerald-600 text-white"
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                      }`}
                    >
                      {view === "DAILY"
                        ? "Daily View"
                        : view === "WEEKLY"
                          ? "Weekly View"
                          : view === "MONTHLY"
                            ? "Monthly View"
                            : "Custom Date Range"}
                    </button>
                  )
                )}
              </div>
            </div>


            {dashboardView === "CUSTOM" && (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label>
                  <span className="text-xs font-bold text-zinc-400">
                    From Date
                  </span>

                  <input
                    type="date"
                    value={dashboardFromDate}
                    onChange={(event) => setDashboardFromDate(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </label>

                <label>
                  <span className="text-xs font-bold text-zinc-400">
                    To Date
                  </span>

                  <input
                    type="date"
                    value={dashboardToDate}
                    onChange={(event) => setDashboardToDate(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </label>
              </div>
            )}

            <p className="mt-4 text-xs font-semibold text-zinc-500">
              Active range: {dashboardFromDate} → {dashboardToDate}
            </p>
          </div>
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


            {selectedOperator && (
              <div className="mb-6 rounded-3xl border border-emerald-800 bg-zinc-900 p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black">
                      {selectedOperator.operator.tradingName}
                    </h2>

                    <p className="text-zinc-400">
                      {selectedOperator.operator.legalName}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedOperatorId(null)}
                    className="rounded-xl bg-zinc-800 px-4 py-2 text-sm font-bold"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-4">

                  <MetricCard
                    label="Gross Sales"
                    value={formatRwf(
                      selectedOperator.grossTicketSalesRwf
                    )}
                    description="Passenger payments"
                  />

                  <MetricCard
                    label="Commission"
                    value={formatRwf(
                      selectedOperator.platformCommissionRwf
                    )}
                    description="K-BUS earnings"
                  />

                  <MetricCard
                    label="Operator Revenue"
                    value={formatRwf(
                      selectedOperator.operatorPayoutRwf
                    )}
                    description="Net operator income"
                  />

                  <MetricCard
                    label="Receipts"
                    value={String(
                      selectedOperator.passengerReceiptCount
                    )}
                    description="Passenger receipts issued"
                  />


                  <MetricCard
                    label="Trips"
                    value={String(selectedOperator.tripCount)}
                    description="Trips in selected period"
                  />

                  <MetricCard
                    label="Confirmed Tickets"
                    value={String(selectedOperator.confirmedTicketCount)}
                    description="Passengers transported"
                  />

                  <MetricCard
                    label="Drivers"
                    value={String(selectedOperator.driverCount)}
                    description="Active drivers"
                  />

                  <MetricCard
                    label="Trip Staff"
                    value={String(selectedOperator.tripStaffCount)}
                    description="Active trip staff"
                  />

                  <MetricCard
                    label="Operator Admins"
                    value={String(selectedOperator.adminCount)}
                    description="Active admins"
                  />
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">

                  <div className="rounded-2xl bg-zinc-950 p-4">
                    <p className="text-xs text-zinc-500">
                      TIN
                    </p>

                    <p className="mt-1 font-black">
                      {selectedOperator.operator.tin}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-zinc-950 p-4">
                    <p className="text-xs text-zinc-500">
                      Status
                    </p>

                    <p className="mt-1 font-black">
                      {selectedOperator.operator.status}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-zinc-950 p-4">
                    <p className="text-xs text-zinc-500">
                      Platform Invoices
                    </p>

                    <p className="mt-1 font-black">
                      {selectedOperator.platformInvoiceCount}
                    </p>
                  </div>

                </div>
              </div>
            )}

            <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Operator Summary</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Gross sales, commission and payout per operator.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-237 border-collapse text-left">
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
                        onClick={() => setSelectedOperatorId(item.operator.id)}
                        className={`border-t border-zinc-800 text-sm text-zinc-200 cursor-pointer hover:bg-zinc-800/40 ${
                          selectedOperatorId === item.operator.id
                            ? "bg-zinc-800/50"
                            : ""
                        }`}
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
          </>
        )}

        

        {activeTab === "OPERATORS" && (
          <div className="grid gap-6 lg:grid-cols-2">

            {/* CREATE OPERATOR */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Create Operator</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Platform admin only. Use test operator details during development.
              </p>

              <Field label="Legal Name" value={operatorForm.legalName}
                onChange={(value) => setOperatorForm({ ...operatorForm, legalName: value })} />

              <Field label="Trading Name" value={operatorForm.tradingName}
                onChange={(value) => setOperatorForm({ ...operatorForm, tradingName: value })} />

              <Field label="TIN" value={operatorForm.tin}
                onChange={(value) => setOperatorForm({ ...operatorForm, tin: value })} />

              <Field label="RURA License No." value={operatorForm.ruraLicenseNo}
                onChange={(value) => setOperatorForm({ ...operatorForm, ruraLicenseNo: value })} />

              <Field label="Phone Number" value={operatorForm.phoneNumber}
                onChange={(value) => setOperatorForm({ ...operatorForm, phoneNumber: value })} />

              <Field label="Email" value={operatorForm.email}
                onChange={(value) => setOperatorForm({ ...operatorForm, email: value })} />

              <div className="mt-5">
                <Button fullWidth onClick={createOperator} disabled={creatingOperator}>
                  {creatingOperator ? "Creating..." : "Create Operator"}
                </Button>
              </div>
            </div>

            {/* INVITE OPERATOR ADMIN */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Invite Operator Admin</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Send an invitation to assign an operator admin.
              </p>

              <SelectField
                label="Operator"
                value={operatorAdminInvite.operatorId}
                onChange={(value) =>
                  setOperatorAdminInvite({ ...operatorAdminInvite, operatorId: value })
                }
                options={operators.map((op) => ({
                  label: op.tradingName,
                  value: op.id
                }))}
              />

              <Field label="Full Name" value={operatorAdminInvite.fullName}
                onChange={(value) => setOperatorAdminInvite({ ...operatorAdminInvite, fullName: value })} />

              <Field label="Phone Number" value={operatorAdminInvite.phoneNumber}
                onChange={(value) => setOperatorAdminInvite({ ...operatorAdminInvite, phoneNumber: value })} />

              <Field label="Email" value={operatorAdminInvite.email}
                onChange={(value) => setOperatorAdminInvite({ ...operatorAdminInvite, email: value })} />

              <div className="mt-4">
                <Button onClick={createOperatorAdminInvitation}>Create Invitation</Button>
              </div>

              {operatorInviteLink && (
                <div className="mt-4 break-all rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="text-xs font-bold text-amber-400">Generated Invite Link</p>

                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(operatorInviteLink);
                        setMessage("Invite link copied.");
                      }}
                      className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600"
                    >
                      Copy Link
                    </button>
                  </div>

                  <code className="block select-all text-xs text-slate-300">
                    {operatorInviteLink}
                  </code>
                </div>
              )}

              {message && <p className="mt-3 text-xs text-emerald-400">{message}</p>}
              {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
            </div>


            {/* OPERATORS LIST */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl lg:col-span-2">
              <h2 className="text-2xl font-black">Operators</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Registered operators visible only to platform admin.
              </p>

              <div className="mt-4">
                <Field
                  label="Filter Operators"
                  value={operatorFilter}
                  onChange={setOperatorFilter}
                  placeholder="Search name, TIN, license, status, email, phone..."
                />
              </div>

              <div className="mt-5 space-y-3">
                {filteredOperators.map((operator) => (
                  <div key={operator.id} className="rounded-2xl bg-zinc-950 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-black">{operator.tradingName}</p>
                        <p className="mt-1 text-sm text-zinc-400">{operator.legalName}</p>
                        <p className="mt-1 text-xs text-zinc-500">TIN: {operator.tin}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          License: {operator.ruraLicenseNo || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Email: {operator.email || "N/A"}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
                          {operator.status}
                        </span>

                        <div className="flex flex-wrap justify-end gap-2">
                          <Button variant="primary"
                            onClick={() => updateOperatorStatus(operator.id, "APPROVED")}
                          >
                            Approve
                          </Button>

                          <Button variant="warning"
                            onClick={() => updateOperatorStatus(operator.id, "SUSPENDED")}
                          >
                            Suspend
                          </Button>

                          <Button variant="danger"
                            onClick={() => updateOperatorStatus(operator.id, "REJECTED")}
                          >
                            Reject
                          </Button>

                          <Button
                            variant="primary"
                            onClick={() => {
                              setEditingOperatorId(operator.id);

                              setOperatorEditForm({
                                legalName: operator.legalName || "",
                                tradingName: operator.tradingName || "",
                                tin: operator.tin || "",
                                ruraLicenseNo: operator.ruraLicenseNo || "",
                                phoneNumber: operator.phoneNumber || "",
                                email: operator.email || ""
                              });
                            }}
                          >
                            View & Edit Profile
                          </Button>
                        </div>
                      </div>

                    </div>

                    {editingOperatorId === operator.id && (
                      <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">

                        <Field
                          label="Legal Name"
                          value={operatorEditForm.legalName}
                          onChange={(value) =>
                            setOperatorEditForm({
                              ...operatorEditForm,
                              legalName: value
                            })
                          }
                        />

                        <Field
                          label="Trading Name"
                          value={operatorEditForm.tradingName}
                          onChange={(value) =>
                            setOperatorEditForm({
                              ...operatorEditForm,
                              tradingName: value
                            })
                          }
                        />

                        <Field
                          label="TIN"
                          value={operatorEditForm.tin}
                          onChange={(value) =>
                            setOperatorEditForm({
                              ...operatorEditForm,
                              tin: value
                            })
                          }
                        />

                        <Field
                          label="RURA License"
                          value={operatorEditForm.ruraLicenseNo}
                          onChange={(value) =>
                            setOperatorEditForm({
                              ...operatorEditForm,
                              ruraLicenseNo: value
                            })
                          }
                        />

                        <Field
                          label="Phone Number"
                          value={operatorEditForm.phoneNumber}
                          onChange={(value) =>
                            setOperatorEditForm({
                              ...operatorEditForm,
                              phoneNumber: value
                            })
                          }
                        />

                        <Field
                          label="Email"
                          value={operatorEditForm.email}
                          onChange={(value) =>
                            setOperatorEditForm({
                              ...operatorEditForm,
                              email: value
                            })
                          }
                        />

                        <div className="mt-4 flex gap-2">
                          <Button
                            onClick={() => saveOperatorChanges(operator.id)}
                          >
                            Save Changes
                          </Button>

                          <Button
                            variant="secondary"
                            onClick={() => setEditingOperatorId(null)}
                          >
                            Cancel
                          </Button>
                        </div>

                      </div>
                    )}


                  </div>


                ))}

                {filteredOperators.length === 0 && (
                  <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
                    No operators found.
                  </p>
                )}
              </div>
            </div>

            {/* PENDING STAFF INVITATIONS (NEW SECTION) */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl lg:col-span-2">
              <h2 className="text-2xl font-black">Pending Staff Invitations</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Manage invitations for operator admins, drivers, and trip staff.
              </p>

              <div className="mt-4">
                <Field
                  label="Filter Invitations"
                  value={invitationFilter}
                  onChange={setInvitationFilter}
                  placeholder="Search email, role, status..."
                />
              </div>

              <div className="mt-5 space-y-3">
                {filteredInvitations.map((invite) => (
                  <div key={invite.id} className="rounded-2xl bg-zinc-950 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-black">{invite.email}</p>
                        <p className="mt-1 text-sm text-zinc-400">Role: {invite.role}</p>
                        <p className="mt-1 text-xs text-zinc-500">Status: {invite.status}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Expires: {new Date(invite.expiresAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        {invite.status === "PENDING" && (
                          <Button
                            variant="danger"
                            onClick={() => revokeInvitation(invite.id)}
                          >
                            Revoke
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {filteredInvitations.length === 0 && (
                  <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
                    No invitations found.
                  </p>
                )}
              </div>
            </div>

            
          </div>
        )}



        {activeTab === "STAFF" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Create Staff User</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Create platform admins, operator admins, and drivers.
              </p>

              <Field
                label="Full Name"
                value={userForm.fullName}
                onChange={(value: string) =>
                  setUserForm({ ...userForm, fullName: value })
                }
              />

              <Field
                label="Phone Number"
                value={userForm.phoneNumber}
                onChange={(value: string  ) =>
                  setUserForm({ ...userForm, phoneNumber: value })
                }
              />

              <Field
                label="Email"
                value={userForm.email}
                onChange={(value: string) =>
                  setUserForm({ ...userForm, email: value })
                }
              />

              <Field
                label="Temporary Password"
                value={userForm.password}
                onChange={(value: string) =>
                  setUserForm({ ...userForm, password: value })
                }
              />

              <SelectField
                label="Role"
                value={userForm.role}
                onChange={(value: string) => setUserForm({ ...userForm, role: value })}
                options={[
                  { label: "DRIVER", value: "DRIVER" },
                  { label: "TRIP_STAFF", value: "TRIP_STAFF" },
                  { label: "OPERATOR_ADMIN", value: "OPERATOR_ADMIN" },
                  { label: "PLATFORM_ADMIN", value: "PLATFORM_ADMIN" }
                ]}
                
              />

              {userForm.role !== "PLATFORM_ADMIN" && (
                <SelectField
                    label="Operator"
                    value={userForm.operatorId}
                    onChange={(value: string) =>
                      setUserForm({
                        ...userForm,
                        operatorId: value 
                      })
                    }
                    options={[
                      { label: "Select operator", value: "" },
                      ...filteredOperators.map((operator) => ({
                        label: `${operator.tradingName} · ${operator.status}`,
                        value: operator.id
                      }))
                    ]}
                  />
              )}

              <div className="mt-5">
                <Button fullWidth onClick={createAdminUser} disabled={creatingUser}>
                  {creatingUser ? "Creating..." : "Create User"}
                </Button>
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <h2 className="text-2xl font-black">Staff Users</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Admin, operator, and driver accounts.
              </p>

              <div className="mt-4">
                <Field
                  label="Filter Staff Users"
                  value={userFilter}
                  onChange={setUserFilter}
                  placeholder="Search name, email, phone, role, operator, status..."
                />
              </div>


              <div className="mt-5 space-y-3">
                {filteredAdminUsers.map((staffUser) => (
                  <div
                    key={staffUser.id}
                    className="rounded-2xl bg-zinc-950 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-black">
                          {staffUser.fullName || staffUser.email}
                        </p>
                        <p className="mt-1 text-sm text-zinc-400">
                          {staffUser.email || "No email"}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Phone: {staffUser.phoneNumber}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Operator: {staffUser.operator?.tradingName || "N/A"}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
                          {staffUser.role}
                        </span>

                        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
                          {staffUser.isActive ? "ACTIVE" : "DISABLED"}
                        </span>

                        <button
                          onClick={() =>
                            updateAdminUserStatus(
                              staffUser.id,
                              !staffUser.isActive
                            )
                          }
                          className="rounded-xl bg-zinc-700 px-3 py-2 text-xs font-bold text-white hover:bg-zinc-600"
                        >
                          {staffUser.isActive ? "Disable" : "Enable"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredAdminUsers.length === 0 && (
                  <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
                    No staff users found.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "NOTIFICATIONS" && (
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
            <div className="border-b border-zinc-800 p-5">
              <h2 className="text-2xl font-black">Notification Logs</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Mocked SMS ticket delivery records. Later this will connect to a real
                SMS provider.
              </p>

              <div className="mt-4">
                <Field
                  label="Filter Notifications"
                  value={notificationFilter}
                  onChange={setNotificationFilter}
                  placeholder="Search channel, provider, recipient, status, message..."
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-250 border-collapse text-left">
                <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Provider</th>
                    <th className="px-4 py-3">Recipient</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Message</th>
                    <th className="px-4 py-3">Entity</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredNotifications.map((notification) => (
                    <tr
                      key={notification.id}
                      className="border-t border-zinc-800 text-sm text-zinc-200"
                    >
                      <td className="px-4 py-4 text-zinc-400">
                        {formatDate(notification.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-blue-900 px-3 py-1 text-xs font-bold text-blue-100">
                          {notification.channel}
                        </span>
                      </td>

                      <td className="px-4 py-4">{notification.provider}</td>

                      <td className="px-4 py-4 font-semibold">
                        {notification.recipient}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-emerald-900 px-3 py-1 text-xs font-bold text-emerald-100">
                          {notification.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <pre className="max-w-md whitespace-pre-wrap rounded-xl bg-zinc-950 p-3 text-xs text-zinc-300">
                          {notification.message}
                        </pre>
                      </td>

                      <td className="px-4 py-4 text-xs text-zinc-500">
                        <div>{notification.entityType || "N/A"}</div>
                        <div>{notification.entityId || ""}</div>
                      </td>
                    </tr>
                  ))}

                  {filteredNotifications.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        No notification logs match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}


        {activeTab === "STOP_REQUESTS" && (
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">

            <h2 className="text-2xl font-black">
              Stop Requests
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              Review stop requests submitted by operators.
            </p>
            <div className="mt-4">
              <SelectField
                label="Status"
                value={stopRequestStatusFilter}
                onChange={setStopRequestStatusFilter}
                options={[
                  { label: "Pending", value: "PENDING" },
                  { label: "Approved", value: "APPROVED" },
                  { label: "Rejected", value: "REJECTED" },
                  { label: "Duplicate", value: "DUPLICATE" }
                ]}
              />
            </div>



            <div className="mt-5 space-y-3">
              {filteredStopRequests.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
                  <p className="text-lg font-semibold text-zinc-300">
                    No  Such stop requests found
                  </p>
                </div>
              ) : (
                filteredStopRequests.map((request) => (
                  <div
                    key={request.id}
                    className="rounded-2xl bg-zinc-950 p-4"
                  >
                    <p className="font-black text-white">
                      {request.requestedName}
                    </p>

                    <div className="mt-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          request.status === "APPROVED"
                            ? "bg-emerald-900 text-emerald-100"
                            : request.status === "REJECTED"
                            ? "bg-red-900 text-red-100"
                            : request.status === "DUPLICATE"
                            ? "bg-amber-900 text-amber-100"
                            : "bg-blue-900 text-blue-100"
                        }`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-zinc-500">
                      {request.requestedDistrict} · {request.requestedProvince}
                    </p>

                    <p className="mt-1 text-xs text-blue-400">
                      Operator: {request.operator?.tradingName}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Requested by: {request.createdByUser?.fullName}
                    </p>

                    {request.requestedNote && (
                      <p className="mt-3 text-sm text-zinc-300">
                        {request.requestedNote}
                      </p>
                    )}

                    {request.status === "PENDING" && (
                      <div className="mt-4 flex gap-2">
                      <Button
                        onClick={() => {
                          setEditingStopRequestId(request.id);

                          setStopApprovalForm({
                            canonicalName: request.requestedName || "",
                            displayName: request.requestedName || "",
                            shortCode: "",
                            province: request.requestedProvince || "",
                            district: request.requestedDistrict || "",
                            type: "TOWN",
                            aliases: request.requestedName || "",
                            adminNote: ""
                          });
                        }}
                      >
                        Edit & Approve
                      </Button>

                      <Button
                        onClick={() => rejectStopRequest(request.id)}
                      >
                        Reject
                      </Button>
                    </div>
                  )}

                    {editingStopRequestId === request.id && (
                      <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">

                        <Field
                          label="Canonical Name"
                          value={stopApprovalForm.canonicalName}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              canonicalName: value
                            })
                          }
                        />

                        <Field
                          label="Display Name"
                          value={stopApprovalForm.displayName}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              displayName: value
                            })
                          }
                        />

                        <Field
                          label="Short Code"
                          value={stopApprovalForm.shortCode}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              shortCode: value
                            })
                          }
                        />

                        <Field
                          label="Province"
                          value={stopApprovalForm.province}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              province: value
                            })
                          }
                        />

                        <Field
                          label="District"
                          value={stopApprovalForm.district}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              district: value
                            })
                          }
                        />

                        <SelectField
                          label="Stop Type"
                          value={stopApprovalForm.type}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              type: value
                            })
                          }
                          options={[
                            { label: "CITY", value: "CITY" },
                            { label: "TERMINAL", value: "TERMINAL" },
                            { label: "TOWN", value: "TOWN" },
                            { label: "SUBURB", value: "SUBURB" },
                            { label: "BORDER", value: "BORDER" }
                          ]}
                        />

                        <Field
                          label="Aliases (comma separated)"
                          value={stopApprovalForm.aliases}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              aliases: value
                            })
                          }
                        />

                        <Field
                          label="Admin Note"
                          value={stopApprovalForm.adminNote}
                          onChange={(value) =>
                            setStopApprovalForm({
                              ...stopApprovalForm,
                              adminNote: value
                            })
                          }
                        />

                        <div className="mt-4 flex gap-2">
                          <Button
                            onClick={() =>
                              approveStopRequest(
                                request.id,
                                {
                                  canonicalName: stopApprovalForm.canonicalName,
                                  displayName: stopApprovalForm.displayName,
                                  shortCode: stopApprovalForm.shortCode || undefined,
                                  province: stopApprovalForm.province,
                                  district: stopApprovalForm.district || undefined,
                                  type: stopApprovalForm.type,
                                  aliases: stopApprovalForm.aliases
                                    .split(",")
                                    .map((item) => item.trim())
                                    .filter(Boolean),
                                  adminNote: stopApprovalForm.adminNote || undefined
                                }
                              )
                            }
                          >
                            Save & Approve
                          </Button>

                          <Button
                            variant="secondary"
                            onClick={() => setEditingStopRequestId(null)}
                          >
                            Cancel
                          </Button>
                        </div>

                      </div>
                    )}


                  </div>
                ))
              )}
            </div>
          </div>
        )}







        {activeTab === "AUDIT" && (
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
            <div className="border-b border-zinc-800 p-5">
              <h2 className="text-2xl font-black">Audit Logs</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Recent critical system actions including approvals, trip creation,
                ticket scans and boarding.
              </p>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <Field
                  label="Filter Audit Logs"
                  value={auditFilter}
                  onChange={setAuditFilter}
                  placeholder="Search actor, action, entity, metadata..."
                />

                <SelectField
                  label="Audit Action"
                  value={auditActionFilter}
                  onChange={setAuditActionFilter}
                  options={auditActionOptions}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-250 border-collapse text-left">
                <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">Entity ID</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Metadata</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAuditLogs.map((log) => {
                    const metadata = getAuditMetadataRecord(log);
                    const cleanMetadata = getAuditMetadataWithoutActor(log);
                    const isTripAudit = isTripAuditAction(log.action);

                    return (
                      <tr
                        key={log.id}
                        className="border-t border-zinc-800 text-sm text-zinc-200"
                      >
                        <td className="px-4 py-4 text-zinc-400">
                          {formatDate(log.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              isTripAudit
                                ? "bg-blue-900 text-blue-100"
                                : "bg-zinc-800 text-zinc-200"
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>

                        <td className="px-4 py-4">{log.entityType}</td>

                        <td className="px-4 py-4 text-xs text-zinc-500">
                          {log.entityId || "N/A"}
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-bold text-zinc-100">
                            {getAuditActorLabel(log)}
                          </div>

                          {log.actorUserId && (
                            <div className="mt-1 text-xs text-zinc-500">
                              User ID: {log.actorUserId}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          {isTripAudit ? (
                            <div className="space-y-2 rounded-xl bg-zinc-950 p-3 text-xs">
                              <div className="font-black text-blue-200">
                                {getTripAuditTitle(log)}
                              </div>

                              <div className="grid gap-2 md:grid-cols-2">
                                <div>
                                  <span className="text-zinc-500">Action time</span>
                                  <div className="font-bold text-zinc-200">
                                    {formatDate(log.createdAt)}
                                  </div>
                                </div>

                                <div>
                                  <span className="text-zinc-500">Operator ID</span>
                                  <div className="font-bold text-zinc-200">
                                    {getAuditTextValue(metadata.operatorId)}
                                  </div>
                                </div>

                                <div>
                                  <span className="text-zinc-500">Route ID</span>
                                  <div className="font-bold text-zinc-200">
                                    {getAuditTextValue(metadata.routeId)}
                                  </div>
                                </div>

                                <div>
                                  <span className="text-zinc-500">Bus ID</span>
                                  <div className="font-bold text-zinc-200">
                                    {getAuditTextValue(metadata.busId)}
                                  </div>
                                </div>

                                {"status" in metadata && (
                                  <div>
                                    <span className="text-zinc-500">Status</span>
                                    <div className="font-bold text-zinc-200">
                                      {getAuditTextValue(metadata.status)}
                                    </div>
                                  </div>
                                )}

                                {"reason" in metadata && (
                                  <div>
                                    <span className="text-zinc-500">Reason</span>
                                    <div className="font-bold text-red-200">
                                      {getAuditTextValue(metadata.reason)}
                                    </div>
                                  </div>
                                )}

                                {"departureTime" in metadata && (
                                  <div>
                                    <span className="text-zinc-500">Departure</span>
                                    <div className="font-bold text-zinc-200">
                                      {getAuditTextValue(metadata.departureTime)}
                                    </div>
                                  </div>
                                )}

                                {"priceRwf" in metadata && (
                                  <div>
                                    <span className="text-zinc-500">Price</span>
                                    <div className="font-bold text-emerald-300">
                                      {formatRwf(Number(metadata.priceRwf || 0))}
                                    </div>
                                  </div>
                                )}

                                {"platformSeatCapacity" in metadata && (
                                  <div>
                                    <span className="text-zinc-500">K-BUS seats</span>
                                    <div className="font-bold text-zinc-200">
                                      {getAuditTextValue(metadata.platformSeatCapacity)}
                                    </div>
                                  </div>
                                )}

                                {"confirmedCount" in metadata && (
                                  <div>
                                    <span className="text-zinc-500">Confirmed tickets</span>
                                    <div className="font-bold text-zinc-200">
                                      {getAuditTextValue(metadata.confirmedCount)}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <details className="mt-2">
                                <summary className="cursor-pointer font-bold text-zinc-400">
                                  View raw metadata
                                </summary>

                                <pre className="mt-2 max-w-lg whitespace-pre-wrap rounded-xl bg-black/40 p-3 text-[11px] text-zinc-300">
                                  {JSON.stringify(cleanMetadata, null, 2)}
                                </pre>
                              </details>
                            </div>
                          ) : (
                            <pre className="max-w-lg whitespace-pre-wrap rounded-xl bg-zinc-950 p-3 text-xs text-zinc-300">
                              {JSON.stringify(cleanMetadata, null, 2)}
                            </pre>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredAuditLogs.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        No audit logs match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {data && activeTab === "FISCAL" && (
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
            <div className="border-b border-zinc-800 p-5">
              <h2 className="text-2xl font-black">Recent Fiscal Documents</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Includes operator passenger receipts and K-BUS platform
                commission invoices.
              </p>

              <div className="mt-4">
                <Field
                  label="Filter Fiscal Documents"
                  value={fiscalDocumentFilter}
                  onChange={setFiscalDocumentFilter}
                  placeholder="Search operator, type, passenger, type, seller, buyer..."
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-275 border-collapse text-left">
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
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Raw</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredFiscalDocuments.map((document) => (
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

                      {/* Replaced invoice/receipt cell */}
                      <td className="px-4 py-4">
                        <div className="font-semibold text-zinc-100">
                          {document.officialReceiptNumber ||
                            document.mockInvoiceNumber ||
                            "Not issued yet"}
                        </div>

                        {document.externalFiscalRef && (
                          <div className="mt-1 text-xs text-zinc-500">
                            External ref: {document.externalFiscalRef}
                          </div>
                        )}

                        {document.verificationCode && (
                          <div className="mt-1 text-xs text-zinc-500">
                            Verify: {document.verificationCode}
                          </div>
                        )}

                        {document.issuedAt && (
                          <div className="mt-1 text-xs text-emerald-400">
                            Issued: {formatDate(document.issuedAt)}
                          </div>
                        )}
                      </td>

                      {/* Added Status cell */}
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            document.status === "SUBMITTED"
                              ? "bg-emerald-900 text-emerald-100"
                              : document.status === "FAILED"
                                ? "bg-red-900 text-red-100"
                                : document.status === "PENDING"
                                  ? "bg-amber-900 text-amber-100"
                                  : "bg-zinc-800 text-zinc-200"
                          }`}
                        >
                          {document.status}
                        </span>

                        {document.failureReason && (
                          <div className="mt-2 max-w-xs text-xs font-semibold text-red-300">
                            {document.failureReason}
                          </div>
                        )}

                        {document.status === "FAILED" && (
                          <button
                            type="button"
                            disabled
                            className="mt-2 rounded-xl bg-zinc-800 px-3 py-2 text-xs font-black text-zinc-400"
                            title="Retry will be connected after EBM provider integration"
                          >
                            Retry later
                          </button>
                        )}
                      </td>

                      {/* Added raw request/response details cell */}
                      <td className="px-4 py-4">
                        <details className="max-w-lg">
                          <summary className="cursor-pointer text-xs font-black text-blue-300">
                            View raw fiscal data
                          </summary>

                          <pre className="mt-2 max-h-80 overflow-auto rounded-xl bg-black/40 p-3 text-[11px] text-zinc-300">
                            {JSON.stringify(
                              {
                                rawRequest: document.rawRequest || null,
                                rawResponse: document.rawResponse || null
                              },
                              null,
                              2
                            )}
                          </pre>
                        </details>
                      </td>
                    </tr>
                  ))}

                  {filteredFiscalDocuments.length === 0 && (
                    <tr>
                      <td
                        colSpan={11}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        {fiscalDocumentFilter.trim()
                          ? "No fiscal documents match your filter."
                          : "No fiscal documents yet. Create passenger bookings first."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}


        {activeTab === "COMMISSION_INVOICES" && (
          <div className="space-y-6">

            {/* SUMMARY */}
            <div className="grid gap-5 md:grid-cols-4">
              <MetricCard
                label="Total Outstanding"
                value={formatRwf(
                  commissionInvoiceSummary.totalOutstandingRwf
                )}
                description="Commission still owed to K-BUS"
              />

              <MetricCard
                label="Total Collected"
                value={formatRwf(
                  commissionInvoiceSummary.totalCollectedRwf
                )}
                description="Commission payments received"
              />

              <MetricCard
                label="Overdue Invoices"
                value={String(
                  commissionInvoiceSummary.overdueCount
                )}
                description="Invoices past their due date"
              />

              <MetricCard
                label="Invoices Issued"
                value={String(
                  commissionInvoiceSummary.invoiceCount
                )}
                description="Commission invoice records"
              />
            </div>

            {/* ISSUE FORM */}
            <Panel title="Issue Commission Invoice">
              <p className="mb-4 text-sm text-zinc-400">
                Select an operator and period, preview the
                eligible ticket sales, then confirm issuance.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <SelectField
                  label="Operator"
                  value={commissionInvoiceForm.operatorId}
                  onChange={(value) => {
                    setCommissionInvoiceForm((current) => ({
                      ...current,
                      operatorId: value
                    }));

                    setCommissionInvoicePreview(null);
                  }}
                  options={[
                    {
                      label: "Select approved operator",
                      value: ""
                    },
                    ...operators
                      .filter(
                        (operator) =>
                          operator.status === "APPROVED"
                      )
                      .map((operator) => ({
                        label:
                          `${operator.tradingName} · ` +
                          `${operator.tin}`,
                        value: operator.id
                      }))
                  ]}
                />

                <SelectField
                  label="Invoice Period"
                  value={commissionInvoiceForm.periodType}
                  onChange={(value) =>
                    changeCommissionInvoicePeriod(
                      value as CommissionInvoicePeriodType
                    )
                  }
                  options={[
                    {
                      label: "Daily",
                      value: "DAILY"
                    },
                    {
                      label: "Weekly",
                      value: "WEEKLY"
                    },
                    {
                      label: "Monthly",
                      value: "MONTHLY"
                    },
                    {
                      label: "Custom Date Range",
                      value: "CUSTOM"
                    }
                  ]}
                />

                <label>
                  <span className="text-sm font-bold text-zinc-300">
                    Period Start
                  </span>

                  <input
                    type="date"
                    value={
                      commissionInvoiceForm.periodStart
                    }
                    disabled={
                      commissionInvoiceForm.periodType !==
                      "CUSTOM"
                    }
                    onChange={(event) => {
                      const periodStart =
                        event.target.value;

                      setCommissionInvoiceForm(
                        (current) => ({
                          ...current,
                          periodStart
                        })
                      );

                      setCommissionInvoicePreview(null);
                    }}
                    className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </label>

                <label>
                  <span className="text-sm font-bold text-zinc-300">
                    Period End
                  </span>

                  <input
                    type="date"
                    value={commissionInvoiceForm.periodEnd}
                    disabled={
                      commissionInvoiceForm.periodType !==
                      "CUSTOM"
                    }
                    onChange={(event) => {
                      const periodEnd =
                        event.target.value;

                      setCommissionInvoiceForm(
                        (current) => ({
                          ...current,
                          periodEnd,
                          dueDate:
                            addDaysToDateValue(
                              periodEnd,
                              7
                            )
                        })
                      );

                      setCommissionInvoicePreview(null);
                    }}
                    className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </label>

                <label>
                  <span className="text-sm font-bold text-zinc-300">
                    Due Date
                  </span>

                  <input
                    type="date"
                    value={commissionInvoiceForm.dueDate}
                    onChange={(event) =>
                      setCommissionInvoiceForm(
                        (current) => ({
                          ...current,
                          dueDate: event.target.value
                        })
                      )
                    }
                    className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </label>

                <Field
                  label="Invoice Notes"
                  value={commissionInvoiceForm.notes}
                  onChange={(value) =>
                    setCommissionInvoiceForm(
                      (current) => ({
                        ...current,
                        notes: value
                      })
                    )
                  }
                  placeholder="Optional accounting note..."
                />
              </div>

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <input
                  type="checkbox"
                  checked={
                    commissionInvoiceForm.sendEmail
                  }
                  onChange={(event) =>
                    setCommissionInvoiceForm(
                      (current) => ({
                        ...current,
                        sendEmail: event.target.checked
                      })
                    )
                  }
                  className="mt-1 h-4 w-4"
                />

                <span>
                  <span className="block font-bold text-zinc-200">
                    Send invoice to operator email
                  </span>

                  <span className="mt-1 block text-xs text-zinc-500">
                    The invoice always appears on the operator
                    platform. Email delivery is optional.
                  </span>
                </span>
              </label>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  onClick={previewCommissionInvoice}
                  disabled={commissionInvoiceLoading}
                >
                  {commissionInvoiceLoading
                    ? "Calculating..."
                    : "Preview Invoice"}
                </Button>

                {commissionInvoicePreview && (
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setCommissionInvoicePreview(null)
                    }
                  >
                    Clear Preview
                  </Button>
                )}
              </div>
            </Panel>

            {/* PREVIEW */}
            {commissionInvoicePreview && (
              <div className="rounded-3xl border border-amber-800 bg-zinc-900 p-5 shadow-xl">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-amber-300">
                      Invoice Preview
                    </p>

                    <h2 className="mt-2 text-2xl font-black">
                      {
                        commissionInvoicePreview.operator
                          .tradingName
                      }
                    </h2>

                    <p className="mt-1 text-sm text-zinc-400">
                      {
                        commissionInvoicePreview.operator
                          .legalName
                      }{" "}
                      · TIN{" "}
                      {
                        commissionInvoicePreview.operator
                          .tin
                      }
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {formatDate(
                        commissionInvoicePreview.periodStart
                      )}{" "}
                      →{" "}
                      {formatDate(
                        commissionInvoicePreview.periodEnd
                      )}
                    </p>
                  </div>

                  <span className="rounded-full bg-amber-900 px-3 py-1 text-xs font-black text-amber-100">
                    {
                      commissionInvoicePreview.periodType
                    }
                  </span>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-4">
                  <MetricCard
                    label="Trips"
                    value={String(
                      commissionInvoicePreview.tripCount
                    )}
                    description="Trips with eligible sales"
                  />

                  <MetricCard
                    label="Ticket Records"
                    value={String(
                      commissionInvoicePreview.ticketCount
                    )}
                    description="Successful booking/ticket records"
                  />

                  <MetricCard
                    label="Passengers"
                    value={String(
                      commissionInvoicePreview.passengerCount
                    )}
                    description="Passenger seats sold"
                  />

                  <MetricCard
                    label="Already Invoiced"
                    value={String(
                      commissionInvoicePreview
                        .excludedAlreadyInvoicedCount
                    )}
                    description="Excluded from this invoice"
                  />
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <MetricCard
                    label="Gross Sales"
                    value={formatRwf(
                      commissionInvoicePreview.grossSalesRwf
                    )}
                    description="Successful passenger payments"
                  />

                  <MetricCard
                    label={`K-BUS Commission (${commissionInvoicePreview.commissionRate}%)`}
                    value={formatRwf(
                      commissionInvoicePreview
                        .commissionAmountRwf
                    )}
                    description="Amount payable to K-BUS"
                  />

                  <MetricCard
                    label="Operator Net Earnings"
                    value={formatRwf(
                      commissionInvoicePreview.operatorNetRwf
                    )}
                    description="Gross sales less commission"
                  />
                </div>

                <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-800">
                  <table className="w-full min-w-225 border-collapse text-left">
                    <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">Route</th>
                        <th className="px-4 py-3">Departure</th>
                        <th className="px-4 py-3">Bus</th>
                        <th className="px-4 py-3">Tickets</th>
                        <th className="px-4 py-3">Passengers</th>
                        <th className="px-4 py-3">Gross</th>
                        <th className="px-4 py-3">Commission</th>
                        <th className="px-4 py-3">Operator Net</th>
                      </tr>
                    </thead>

                    <tbody>
                      {commissionInvoicePreview.tripBreakdown.map(
                        (trip) => (
                          <tr
                            key={trip.tripId}
                            className="border-t border-zinc-800 text-sm text-zinc-200"
                          >
                            <td className="px-4 py-4 font-bold">
                              {trip.route}
                            </td>

                            <td className="px-4 py-4 text-zinc-400">
                              {formatDate(
                                trip.departureTime
                              )}
                            </td>

                            <td className="px-4 py-4">
                              {trip.busPlateNumber}
                            </td>

                            <td className="px-4 py-4">
                              {trip.ticketCount}
                            </td>

                            <td className="px-4 py-4">
                              {trip.passengerCount}
                            </td>

                            <td className="px-4 py-4 font-bold">
                              {formatRwf(
                                trip.grossSalesRwf
                              )}
                            </td>

                            <td className="px-4 py-4 font-bold text-amber-300">
                              {formatRwf(
                                trip.commissionAmountRwf
                              )}
                            </td>

                            <td className="px-4 py-4 font-bold text-emerald-300">
                              {formatRwf(
                                trip.operatorNetRwf
                              )}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-zinc-400">
                    Eligible sales:{" "}
                    <span className="font-black text-zinc-100">
                      {
                        commissionInvoicePreview
                          .eligibleSaleCount
                      }
                    </span>
                  </p>

                  <Button
                    onClick={issueCommissionInvoice}
                    disabled={
                      commissionInvoiceIssuing ||
                      commissionInvoicePreview
                        .eligibleSaleCount === 0
                    }
                  >
                    {commissionInvoiceIssuing
                      ? "Issuing..."
                      : "Confirm & Issue Invoice"}
                  </Button>
                </div>
              </div>
            )}

            {/* INVOICE HISTORY */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-2xl font-black">
                    Commission Invoices
                  </h2>

                  <p className="mt-1 text-sm text-zinc-400">
                    Manage invoices issued to operators and
                    record confirmed payments.
                  </p>
                </div>

                <Button
                  variant="secondary"
                  onClick={() =>
                    loadCommissionInvoices()
                  }
                  disabled={commissionInvoiceLoading}
                >
                  Refresh Invoices
                </Button>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <Field
                  label="Search Invoices"
                  value={commissionInvoiceFilter}
                  onChange={setCommissionInvoiceFilter}
                  placeholder="Invoice number, operator, TIN, status..."
                />

                <SelectField
                  label="Invoice Status"
                  value={commissionInvoiceStatusFilter}
                  onChange={
                    setCommissionInvoiceStatusFilter
                  }
                  options={[
                    {
                      label: "All statuses",
                      value: ""
                    },
                    {
                      label: "Issued",
                      value: "ISSUED"
                    },
                    {
                      label: "Partially Paid",
                      value: "PARTIALLY_PAID"
                    },
                    {
                      label: "Paid",
                      value: "PAID"
                    },
                    {
                      label: "Overdue",
                      value: "OVERDUE"
                    },
                    {
                      label: "Cancelled",
                      value: "CANCELLED"
                    }
                  ]}
                />
              </div>

              <div className="mt-5 space-y-4">
                {filteredCommissionInvoices.map(
                  (invoice) => (
                    <div
                      key={invoice.id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-black text-zinc-100">
                              {invoice.invoiceNumber}
                            </p>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-black ${getCommissionInvoiceStatusClass(
                                invoice.status
                              )}`}
                            >
                              {invoice.status}
                            </span>
                          </div>

                          <p className="mt-2 font-bold text-zinc-300">
                            {
                              invoice.operator
                                .tradingName
                            }
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            {
                              invoice.operator
                                .legalName
                            }{" "}
                            · TIN {invoice.operator.tin}
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            Period:{" "}
                            {formatDate(
                              invoice.periodStart
                            )}{" "}
                            →{" "}
                            {formatDate(invoice.periodEnd)}
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            Due:{" "}
                            {invoice.dueDate
                              ? formatDate(invoice.dueDate)
                              : "N/A"}
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-xl bg-zinc-900 p-3">
                            <p className="text-xs text-zinc-500">
                              Gross Sales
                            </p>
                            <p className="mt-1 font-black">
                              {formatRwf(
                                invoice.grossSalesRwf
                              )}
                            </p>
                          </div>

                          <div className="rounded-xl bg-zinc-900 p-3">
                            <p className="text-xs text-zinc-500">
                              Commission
                            </p>
                            <p className="mt-1 font-black text-amber-300">
                              {formatRwf(
                                invoice.commissionAmountRwf
                              )}
                            </p>
                          </div>

                          <div className="rounded-xl bg-zinc-900 p-3">
                            <p className="text-xs text-zinc-500">
                              Outstanding
                            </p>
                            <p className="mt-1 font-black text-red-300">
                              {formatRwf(
                                invoice.outstandingAmountRwf
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {![
                          "PAID",
                          "CANCELLED"
                        ].includes(invoice.status) &&
                          invoice.outstandingAmountRwf >
                            0 && (
                            <Button
                              onClick={() =>
                                openCommissionInvoicePayment(
                                  invoice
                                )
                              }
                            >
                              Record Payment
                            </Button>
                          )}

                        {invoice.amountPaidRwf === 0 &&
                          invoice.status !== "PAID" &&
                          invoice.status !==
                            "CANCELLED" && (
                            <Button
                              variant="danger"
                              onClick={() =>
                                cancelCommissionInvoice(
                                  invoice
                                )
                              }
                            >
                              Cancel Invoice
                            </Button>
                          )}
                      </div>

                      {commissionInvoicePaymentId ===
                        invoice.id && (
                        <div className="mt-4 rounded-2xl border border-blue-900 bg-zinc-900 p-4">
                          <h3 className="font-black">
                            Record Commission Payment
                          </h3>

                          <p className="mt-1 text-xs text-zinc-500">
                            Outstanding balance:{" "}
                            {formatRwf(
                              invoice.outstandingAmountRwf
                            )}
                          </p>

                          <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <Field
                              label="Amount Received (RWF)"
                              value={
                                commissionPaymentForm.amountRwf
                              }
                              onChange={(value) =>
                                setCommissionPaymentForm(
                                  (current) => ({
                                    ...current,
                                    amountRwf: value
                                  })
                                )
                              }
                            />

                            <SelectField
                              label="Payment Method"
                              value={
                                commissionPaymentForm.method
                              }
                              onChange={(value) =>
                                setCommissionPaymentForm(
                                  (current) => ({
                                    ...current,
                                    method: value
                                  })
                                )
                              }
                              options={[
                                {
                                  label: "MTN MoMo",
                                  value: "MTN_MOMO"
                                },
                                {
                                  label: "Airtel Money",
                                  value: "AIRTEL_MONEY"
                                },
                                {
                                  label: "Bank",
                                  value: "BANK"
                                },
                                {
                                  label: "Cash",
                                  value: "CASH"
                                },
                                {
                                  label: "Manual",
                                  value: "MANUAL"
                                }
                              ]}
                            />

                            <Field
                              label="Payment Reference"
                              value={
                                commissionPaymentForm.reference
                              }
                              onChange={(value) =>
                                setCommissionPaymentForm(
                                  (current) => ({
                                    ...current,
                                    reference: value
                                  })
                                )
                              }
                              placeholder="MoMo transaction or bank reference"
                            />

                            <Field
                              label="Payment Notes"
                              value={
                                commissionPaymentForm.notes
                              }
                              onChange={(value) =>
                                setCommissionPaymentForm(
                                  (current) => ({
                                    ...current,
                                    notes: value
                                  })
                                )
                              }
                            />

                            <label>
                              <span className="text-sm font-bold text-zinc-300">
                                Received At
                              </span>

                              <input
                                type="datetime-local"
                                value={
                                  commissionPaymentForm.receivedAt
                                }
                                onChange={(event) =>
                                  setCommissionPaymentForm(
                                    (current) => ({
                                      ...current,
                                      receivedAt:
                                        event.target.value
                                    })
                                  )
                                }
                                className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                              />
                            </label>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <Button
                              onClick={() =>
                                recordCommissionInvoicePayment(
                                  invoice.id
                                )
                              }
                              disabled={
                                commissionInvoiceLoading
                              }
                            >
                              Save Payment
                            </Button>

                            <Button
                              variant="secondary"
                              onClick={() =>
                                setCommissionInvoicePaymentId(
                                  null
                                )
                              }
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                )}

                {filteredCommissionInvoices.length ===
                  0 && (
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
                    <p className="text-lg font-bold text-zinc-300">
                      No commission invoices found
                    </p>

                    <p className="mt-2 text-sm text-zinc-500">
                      Preview and issue an invoice above, or
                      change the current search filters.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}



        {activeTab === "ACCOUNT" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Security & Password">
              <p className="mb-4 text-sm font-semibold text-zinc-400">
                Change the password for the currently logged-in platform admin account.
              </p>

              <Field
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
              />

              <Field
                label="New Password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
              />

              <Field
                label="Confirm New Password"
                type="password"
                value={confirmNewPassword}
                onChange={setConfirmNewPassword}
              />

              {confirmNewPassword.length > 0 && newPassword !== confirmNewPassword && (
                <p className="mt-2 text-xs font-bold text-red-300">
                  Passwords do not match
                </p>
              )}

              <div className="mt-5">
                <Button onClick={changePassword} disabled={changingPassword}>
                  {changingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </Panel>

            <Panel title="Account Details">
              <div className="space-y-3 text-sm text-zinc-300">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs font-bold uppercase text-zinc-500">
                    Name
                  </p>
                  <p className="mt-1 font-black text-zinc-100">
                    {user.fullName || "N/A"}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs font-bold uppercase text-zinc-500">
                    Email
                  </p>
                  <p className="mt-1 font-black text-zinc-100">
                    {user.email || "N/A"}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs font-bold uppercase text-zinc-500">
                    Phone
                  </p>
                  <p className="mt-1 font-black text-zinc-100">
                    {user.phoneNumber || "N/A"}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs font-bold uppercase text-zinc-500">
                    Role
                  </p>
                  <p className="mt-1 font-black text-zinc-100">
                    {user.role}
                  </p>
                </div>
              </div>
            </Panel>
          </div>
        )}
        
      </section>
    </main>
  );
}