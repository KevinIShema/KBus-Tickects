"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from 'next/navigation'; 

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
// import { RWANDA_DISTRICTS } from "../constants/rwandaDistricts";

import {
  StopSearchField,
  type StopOption
} from "../components/ui/StopSearchField";


const API_BASE_URL =process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

const BOOKING_CLOSE_OPTIONS = [
  { label: "15 minutes before departure", value: "15" },
  { label: "30 minutes before departure", value: "30" },
  { label: "1 hour before departure", value: "60" },
  { label: "2 hours before departure", value: "120" },
  { label: "3 hours before departure", value: "180" },
  { label: "6 hours before departure", value: "360" },
  { label: "1 day before departure", value: "1440" }
];

type AuthUser = {
  id: string;
  sub?: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber: string;
  role: "OPERATOR_ADMIN" | "TRIP_STAFF" | "PLATFORM_ADMIN" | "DRIVER" | "PASSENGER" | string;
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



type RouteStopRef = {
  id: string;
  canonicalName: string;
  displayName: string;
  shortCode?: string | null;
  province: string;
  district?: string | null;
  type: string;
};








type RouteItem = {
  id: string;
  operatorId: string;

  origin: string;
  originStopId?: string | null;
  originStop?: RouteStopRef | null;

  destination: string;
  destinationStopId?: string | null;
  destinationStop?: RouteStopRef | null;

  boardingPoint: string;
  boardingStopId?: string | null;
  boardingStop?: RouteStopRef | null;

  dropoffPoint: string;
  dropoffStopId?: string | null;
  dropoffStop?: RouteStopRef | null;

  estimatedMinutes?: number | null;
  basePriceRwf: number;
  createdAt: string;
};



type OperatorFiscalDocument = {
  id: string;
  operatorId?: string | null;
  bookingId: string;
  documentType: string;
  status: string;

  sellerName: string;
  sellerTin: string;
  buyerName?: string | null;
  buyerPhone?: string | null;
  buyerTin?: string | null;

  itemName: string;
  grossAmountRwf: number;
  vatAmountRwf: number;
  taxCategory: string;

  platformCommissionRwf?: number | null;
  operatorPayoutRwf?: number | null;

  mockInvoiceNumber?: string | null;
  verificationCode?: string | null;

  officialReceiptNumber?: string | null;
  externalFiscalRef?: string | null;
  fiscalQrCode?: string | null;
  verificationUrl?: string | null;
  issuedAt?: string | null;
  failureReason?: string | null;

  rawRequest?: unknown;
  rawResponse?: unknown;

  createdAt: string;
  updatedAt: string;

  booking?: {
    id: string;
    bookingRef: string;
    bookingNumber?: string | null;
    passengerName: string;
    phoneNumber: string;
    totalAmountRwf: number;
    status: string;
    createdAt: string;
    trip?: {
      id: string;
      departureTime: string;
      route?: {
        origin: string;
        destination: string;
        boardingPoint?: string | null;
        dropoffPoint?: string | null;
      };
    };
  };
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
  createdByUserId?: string | null;
  closedByUserId?: string | null;
  cancelledByUserId?: string | null;
  createdByUser?: {
    id: string;
    fullName?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
    role?: string;
  } | null;
  closedByUser?: {
    id: string;
    fullName?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
    role?: string;
  } | null;
  cancelledByUser?: {
    id: string;
    fullName?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
    role?: string;
  } | null;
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


type OperatorCommissionInvoiceStatus =
  | "DRAFT"
  | "ISSUED"
  | "SENT"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE"
  | "CANCELLED";

type OperatorCommissionInvoicePeriodType =
  | "DAILY"
  | "WEEKLY"
  | "MONTHLY"
  | "CUSTOM";

type OperatorCommissionPayment = {
  id: string;
  amountRwf: number;
  method: string;
  reference?: string | null;
  notes?: string | null;
  receivedAt: string;
  createdAt: string;
};

type OperatorCommissionInvoice = {
  id: string;
  operatorId: string;
  invoiceNumber: string;

  periodType: OperatorCommissionInvoicePeriodType;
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

  status: OperatorCommissionInvoiceStatus;

  notes?: string | null;

  issuedAt?: string | null;
  sentAt?: string | null;
  paidAt?: string | null;

  createdAt: string;
  updatedAt: string;

  payments: OperatorCommissionPayment[];

  _count: {
    lines: number;
  };
};

type OperatorCommissionInvoiceLine = {
  id: string;

  invoiceId: string;

  bookingId?: string | null;
  ticketId?: string | null;
  paymentId?: string | null;

  fareAmountRwf: number;
  commissionRate: string | number;
  commissionAmountRwf: number;

  isRefunded: boolean;
  refundedAt?: string | null;
  createdAt: string;

  booking?: {
    id: string;
    bookingRef: string;
    bookingNumber?: string | null;
    passengerName: string;
    passengerCount: number;
    totalAmountRwf: number;

    trip: {
      id: string;
      departureTime: string;
      priceRwf: number;

      route: {
        origin: string;
        destination: string;
        boardingPoint: string;
        dropoffPoint: string;
      };

      bus: {
        plateNumber: string;
        busType?: string | null;
      };
    };
  } | null;

  ticket?: {
    id: string;
    ticketRef: string;
    ticketNumber?: string | null;
    status: string;
  } | null;

  payment?: {
    id: string;
    provider: string;
    providerRef?: string | null;
    amountRwf: number;
    status: string;
    confirmedAt?: string | null;
  } | null;
};

type OperatorCommissionInvoiceDetail =
  OperatorCommissionInvoice & {
    operator: {
      id: string;
      legalName: string;
      tradingName: string;
      tin: string;
      phoneNumber?: string | null;
      email?: string | null;
    };

    lines: OperatorCommissionInvoiceLine[];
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


type OperatorPaymentAccount = {
  id: string;
  operatorId: string;
  provider: string;
  accountType:
    | "MOMO_PHONE"
    | "MOMO_MERCHANT_CODE"
    | "BANK_ACCOUNT"
    | "PROVIDER_SUB_MERCHANT"
    | "MANUAL_REFERENCE";
  settlementMode: "DIRECT_TO_OPERATOR" | "PLATFORM_WALLET";
  accountName?: string | null;
  phoneNumber?: string | null;
  merchantCode?: string | null;
  bankName?: string | null;
  bankAccountNo?: string | null;
  subMerchantId?: string | null;
  manualReference?: string | null;
  isVerified: boolean;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
};


type ReceivingMethod =
  | "MTN_MOMO_PHONE"
  | "MTN_MOMO_MERCHANT"
  | "AIRTEL_MONEY_PHONE"
  | "BANK_ACCOUNT"
  | "PROVIDER_SUB_MERCHANT"
  | "MANUAL_REFERENCE";

type CreateTripPayload = {
  operatorId: string;
  routeId: string;
  busId: string;
  departureTime: string;
  bookingClosesAt: string;
  priceRwf: number;
  capacity: number;
};

const RECEIVING_METHOD_OPTIONS: {
  label: string;
  value: ReceivingMethod;
  provider: string;
  accountType: OperatorPaymentAccount["accountType"];
}[] = [
  {
    label: "MTN MoMo Phone Number",
    value: "MTN_MOMO_PHONE",
    provider: "MTN_MOMO",
    accountType: "MOMO_PHONE"
  },
  {
    label: "MTN MoMo Merchant Code",
    value: "MTN_MOMO_MERCHANT",
    provider: "MTN_MOMO",
    accountType: "MOMO_MERCHANT_CODE"
  },
  {
    label: "Airtel Money Phone Number",
    value: "AIRTEL_MONEY_PHONE",
    provider: "AIRTEL_MONEY",
    accountType: "MOMO_PHONE"
  },
  {
    label: "Bank Account",
    value: "BANK_ACCOUNT",
    provider: "BANK",
    accountType: "BANK_ACCOUNT"
  },
  {
    label: "Provider Sub-Merchant",
    value: "PROVIDER_SUB_MERCHANT",
    provider: "PROVIDER",
    accountType: "PROVIDER_SUB_MERCHANT"
  },
  {
    label: "Manual Reference",
    value: "MANUAL_REFERENCE",
    provider: "MANUAL",
    accountType: "MANUAL_REFERENCE"
  }
];






type CreateDriverInvitationResponse = DriverInvitation & {
  inviteLink: string;
  message: string;
};

type OperatorTab = "OVERVIEW" | "TRIPS" | "DRIVERS" | "SETTLEMENT" | "ACCOUNT"| "FISCAL";
type DashboardView = "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM";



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

  return {
    from: getDateInputValue(start),
    to: getDateInputValue(end)
  };
}

function isDateInsideRange(value: string, from: string, to: string) {
  const date = new Date(value).getTime();
  const fromDate = new Date(`${from}T00:00:00`).getTime();
  const toDate = new Date(`${to}T23:59:59`).getTime();

  return date >= fromDate && date <= toDate;
}

function getUserDisplayName(
  user?: {
    fullName?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
  } | null
) {
  if (!user) return "N/A";
  return user.fullName || user.email || user.phoneNumber || "N/A";
}

// function combineDateAndTimeToIso(dateValue: string, timeValue: string) {
//   const localDate = new Date(`${dateValue}T${timeValue}:00`);

//   if (Number.isNaN(localDate.getTime())) {
//     throw new Error("Invalid departure date or time.");
//   }

//   return localDate.toISOString();
// }

function combineDateAndTimeToIso(dateValue: string, timeValue: string) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hour, minute] = timeValue.split(":").map(Number);

  const localDate = new Date(year, month - 1, day, hour, minute, 0, 0);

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





function getRouteOriginLabel(route?: RouteItem | null) {
  return route?.originStop?.displayName || route?.origin || "N/A";
}

function getRouteDestinationLabel(route?: RouteItem | null) {
  return route?.destinationStop?.displayName || route?.destination || "N/A";
}

function getRouteBoardingLabel(route?: RouteItem | null) {
  return route?.boardingStop?.displayName || route?.boardingPoint || "N/A";
}

function getRouteDropoffLabel(route?: RouteItem | null) {
  return route?.dropoffStop?.displayName || route?.dropoffPoint || "N/A";
}






function getReceivingMethodConfig(method: ReceivingMethod) {
  return RECEIVING_METHOD_OPTIONS.find(
    (option) => option.value === method
  ) || RECEIVING_METHOD_OPTIONS[0];
}

function getPaymentAccountName(account: OperatorPaymentAccount) {
  return (
    account.accountName ||
    account.bankName ||
    account.provider ||
    "Payment receiving account"
  );
}

function getPaymentAccountRawIdentifier(account: OperatorPaymentAccount) {
  return (
    account.merchantCode ||
    account.phoneNumber ||
    account.bankAccountNo ||
    account.subMerchantId ||
    account.manualReference ||
    ""
  );
}

function maskPaymentIdentifier(value?: string | null) {
  if (!value) {
    return "Not configured";
  }

  const cleaned = value.replace(/\s+/g, "");

  if (cleaned.length <= 4) {
    return "*".repeat(cleaned.length);
  }

  return `${"*".repeat(Math.max(4, cleaned.length - 4))}${cleaned.slice(-4)}`;
}

function getPaymentAccountIdentifier(account: OperatorPaymentAccount) {
  const masked = maskPaymentIdentifier(
    getPaymentAccountRawIdentifier(account)
  );

  if (account.accountType === "MOMO_PHONE") {
    return `Phone ${masked}`;
  }

  if (account.accountType === "MOMO_MERCHANT_CODE") {
    return `Merchant code ${masked}`;
  }

  if (account.accountType === "BANK_ACCOUNT") {
    return `${account.bankName || "Bank"} account ${masked}`;
  }

  if (account.accountType === "PROVIDER_SUB_MERCHANT") {
    return `Sub-merchant ${masked}`;
  }

  return `Reference ${masked}`;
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


function getOperatorCommissionInvoiceStatusClass(
  status: OperatorCommissionInvoiceStatus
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
    return "bg-slate-800 text-slate-400";
  }

  return "bg-amber-900 text-amber-100";
}



function getOperatorCommissionInvoiceStatusLabel(
  status: OperatorCommissionInvoiceStatus
) {
  if (status === "PARTIALLY_PAID") {
    return "PARTIALLY PAID";
  }

  if (status === "ISSUED" || status === "SENT") {
    return "OUTSTANDING";
  }

  return status;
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

function InfoPill({ label, value , }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      <span className="mt-1 block text-lg font-bold text-slate-200">
        {value}
      </span>
    </div>
  );
}

export default function OperatorPortalPage() {
  const [email, setEmail] = useState("operator@example.test");
  const [password, setPassword] = useState("password123");
  const router = useRouter();


  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);

  const [operator, setOperator] = useState<Operator | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [settlement, setSettlement] = useState<SettlementResponse | null>(null);


  const [settlementView, setSettlementView] =
    useState<DashboardView>("MONTHLY");

  const [settlementFromDate, setSettlementFromDate] = useState(
    () => getDateRangeForView("MONTHLY").from
  );

  const [settlementToDate, setSettlementToDate] = useState(
    () => getDateRangeForView("MONTHLY").to
  );

  const [settlementLoading, setSettlementLoading] =
    useState(false);


  const [
    operatorCommissionInvoices,
    setOperatorCommissionInvoices
  ] = useState<OperatorCommissionInvoice[]>([]);

  const [
    selectedOperatorCommissionInvoice,
    setSelectedOperatorCommissionInvoice
  ] = useState<OperatorCommissionInvoiceDetail | null>(null);

  const [
    operatorCommissionInvoicesLoading,
    setOperatorCommissionInvoicesLoading
  ] = useState(false);

  const [
    operatorCommissionInvoiceDetailLoading,
    setOperatorCommissionInvoiceDetailLoading
  ] = useState(false);

  const [
    operatorCommissionInvoiceFilter,
    setOperatorCommissionInvoiceFilter
  ] = useState("");

  const [
    operatorCommissionInvoiceStatusFilter,
    setOperatorCommissionInvoiceStatusFilter
  ] = useState("");


  const [
    downloadingOperatorInvoiceId,
    setDownloadingOperatorInvoiceId
  ] = useState<string | null>(null);


  const [drivers, setDrivers] = useState<DriverUser[]>([]);
  const [driverInvitations, setDriverInvitations] = useState<
    DriverInvitation[]
  >([]);

  const [fiscalDocuments, setFiscalDocuments] = useState<OperatorFiscalDocument[]>([]);
  const [fiscalSearch, setFiscalSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword,] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<OperatorTab>("OVERVIEW");

  const [dashboardView, setDashboardView] = useState<DashboardView>("DAILY");
  const defaultDailyRange = getDateRangeForView("DAILY");
  const [dashboardFromDate, setDashboardFromDate] = useState(defaultDailyRange.from);
  const [dashboardToDate, setDashboardToDate] = useState(defaultDailyRange.to);




  const [stopRequestModal, setStopRequestModal] = useState<{
  isOpen: boolean;
  requestedName: string;
  requestedProvince: string;
  requestedDistrict: string;
  requestedAliases: string;
  requestedNote: string;
}>({
  isOpen: false,
  requestedName: "",
  requestedProvince: "",
  requestedDistrict: "",
  requestedAliases: "",
  requestedNote: ""
});

const [submittingStopRequest, setSubmittingStopRequest] = useState(false);

const [paymentAccounts, setPaymentAccounts] = useState<OperatorPaymentAccount[]>([]);

const [paymentAccountForm, setPaymentAccountForm] = useState({
  receivingMethod: "MTN_MOMO_PHONE" as ReceivingMethod,
  accountName: "",
  phoneNumber: "",
  merchantCode: "",
  bankName: "",
  bankAccountNo: "",
  subMerchantId: "",
  manualReference: ""
});

const [
  publishTripModalOpen,
  setPublishTripModalOpen
] = useState(false);

const [
  publishPaymentConfirmed,
  setPublishPaymentConfirmed
] = useState(false);

const [
  publishPaymentAccount,
  setPublishPaymentAccount
] = useState<OperatorPaymentAccount | null>(null);

const [
  pendingTripPayload,
  setPendingTripPayload
] = useState<CreateTripPayload | null>(null);

const [publishingTrip, setPublishingTrip] = useState(false);

  const [busForm, setBusForm] = useState({
    plateNumber: "TEST-789-C",
    capacity: "28",
    busType: "Coaster",
    amenities: "USB Charging, Luggage Rack"
  });

  const [routeForm, setRouteForm] = useState({
    origin: "",
    originStopId: "",
    destination: "",
    destinationStopId: "",
    boardingPoint: "",
    boardingStopId: "",
    dropoffPoint: "",
    dropoffStopId: "",
    estimatedMinutes: "210",
    basePriceRwf: "5000"
  });

  const [tripForm, setTripForm] = useState({
    routeId: "",
    busId: "",
    capacity: "",
    departureDate: getTodayDateInputValue(),
    departureTime: "08:00",
    bookingClosesMinutesBefore: "30"
  });

  
  const [busFilter, setBusFilter] = useState("");
  const [routeFilter, setRouteFilter] = useState("");
  const [tripFilter, setTripFilter] = useState("");
  const [tripStatusFilter, setTripStatusFilter] = useState("");
  const [driverFilter, setDriverFilter] = useState("");


  const [creatingDriverInvite, setCreatingDriverInvite] = useState(false);
  const [latestInviteLink, setLatestInviteLink] = useState("");

  const [driverInviteForm, setDriverInviteForm] = useState({
    fullName: "Test Driver",
    phoneNumber: "0788666001",
    email: "operator-driver001@example.test",
    role: "DRIVER"
  });

  const isTripStaff = user?.role === "TRIP_STAFF";
  const isOperatorAdmin = user?.role === "OPERATOR_ADMIN";
  const canSeeSensitiveOperatorTabs = isOperatorAdmin;

  const currentSetPaymentAccount = useMemo(() => {
    return (
      paymentAccounts.find(
        (account) => account.isActive && account.isDefault
      ) || null
    );
  }, [paymentAccounts]);

  const paymentAccountReady = currentSetPaymentAccount !== null;

  const operatorBuses = useMemo(
    () => buses.filter((bus) => bus.operatorId === user?.operatorId),
    [buses, user?.operatorId]
  );

  const operatorRoutes = useMemo(
    () => routes.filter((route) => route.operatorId === user?.operatorId),
    [routes, user?.operatorId]
  );

  const operatorTrips = useMemo(() => {
    const scopedTrips = trips.filter((trip) => trip.operatorId === user?.operatorId);

    if (user?.role === "TRIP_STAFF") {
      return scopedTrips.filter((trip) => trip.createdByUserId === user.id);
    }

    return scopedTrips;
  }, [trips, user?.operatorId, user?.role, user?.id]);

  const dateFilteredOperatorTrips = useMemo(() => {
    return operatorTrips.filter((trip) =>
      isDateInsideRange(trip.departureTime, dashboardFromDate, dashboardToDate)
    );
  }, [operatorTrips, dashboardFromDate, dashboardToDate]);





  const filteredFiscalDocuments = useMemo(() => {
    const term = fiscalSearch.trim().toLowerCase();

    if (!term) return fiscalDocuments;

    return fiscalDocuments.filter((document) => {
      const text = [
        document.documentType,
        document.status,
        document.sellerName,
        document.sellerTin,
        document.buyerName || "",
        document.buyerPhone || "",
        document.itemName,
        document.taxCategory,
        document.mockInvoiceNumber || "",
        document.verificationCode || "",
        document.officialReceiptNumber || "",
        document.externalFiscalRef || "",
        document.failureReason || "",
        document.booking?.bookingNumber || "",
        document.booking?.bookingRef || "",
        document.booking?.passengerName || "",
        document.booking?.phoneNumber || "",
        document.booking?.trip?.route?.origin || "",
        document.booking?.trip?.route?.destination || ""
      ]
        .join(" ")
        .toLowerCase();

      return text.includes(term);
    });
  }, [fiscalDocuments, fiscalSearch]);






  const selectedTripBus = useMemo(() => {
    return operatorBuses.find((bus) => bus.id === tripForm.busId) || null;
  }, [operatorBuses, tripForm.busId]);

  const selectedTripRoute = useMemo(() => {
    return operatorRoutes.find((route) => route.id === tripForm.routeId) || null;
  }, [operatorRoutes, tripForm.routeId]);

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

  const overviewConfirmedTickets = useMemo(() => {
    return dateFilteredOperatorTrips.reduce(
      (total, trip) => total + trip.confirmedCount,
      0
    );
  }, [dateFilteredOperatorTrips]);

  const overviewGrossSalesRwf = useMemo(() => {
    return dateFilteredOperatorTrips.reduce(
      (total, trip) => total + trip.confirmedCount * trip.priceRwf,
      0
    );
  }, [dateFilteredOperatorTrips]);

  const overviewHeldSeats = useMemo(() => {
    return dateFilteredOperatorTrips.reduce(
      (total, trip) => total + trip.reservedCount,
      0
    );
  }, [dateFilteredOperatorTrips]);




useEffect(() => {
  if (
    token &&
    user?.role === "OPERATOR_ADMIN" &&
    activeTab === "SETTLEMENT"
  ) {
    loadOperatorCommissionInvoices(token);
  }
}, [token, user?.role, activeTab]); 



useEffect(() => {
  if (
    !token ||
    !user?.operatorId ||
    user.role !== "OPERATOR_ADMIN" ||
    activeTab !== "SETTLEMENT"
  ) {
    return;
  }

  loadSettlement(
    token,
    user.operatorId,
    settlementFromDate,
    settlementToDate
  );
}, [
  token,
  user?.operatorId,
  user?.role,
  activeTab,
  settlementFromDate,
  settlementToDate
]);


useEffect(() => {
  restoreSession();
}, []);

useEffect(() => {
  if (token && user?.operatorId) {
    loadDashboard(token, user.operatorId, user.role);
  }
}, [token, user?.operatorId, user?.role]);

useEffect(() => {
  const firstRoute = routes.find(
    (route) => route.operatorId === user?.operatorId
  );

  const firstBus = buses.find(
    (bus) => bus.operatorId === user?.operatorId
  );

  setTripForm((current) => ({
    ...current,
    routeId: current.routeId || firstRoute?.id || "",
    busId: current.busId || firstBus?.id || ""
  }));
}, [routes, buses, user?.operatorId]);

useEffect(() => {
  if (
    user?.role === "TRIP_STAFF" &&
    !["OVERVIEW", "TRIPS"].includes(activeTab)
  ) {
    setActiveTab("OVERVIEW");
  }
}, [user?.role, activeTab]);

useEffect(() => {
  if (!message && !error) {
    return;
  }
 

  const timeout = window.setTimeout(() => {
    setMessage("");
    setError("");
  }, 5000);

  return () => window.clearTimeout(timeout);
}, [message, error]);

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

  const filteredOperatorBuses = useMemo(() => {
  const search = busFilter.trim().toLowerCase();

  if (!search) return operatorBuses;

  return operatorBuses.filter((bus) => {
    return [
      bus.plateNumber,
      bus.busType || "",
      Array.isArray(bus.amenities) ? bus.amenities.join(" ") : ""
    ]
      .join(" ")
      .toLowerCase()
      .includes(search);
  });
}, [operatorBuses, busFilter]);

const filteredOperatorRoutes = useMemo(() => {
  const search = routeFilter.trim().toLowerCase();

  if (!search) return operatorRoutes;

  return operatorRoutes.filter((route) => {
    return [
      getRouteOriginLabel(route),
      getRouteDestinationLabel(route),
      getRouteBoardingLabel(route),
      getRouteDropoffLabel(route),
      route.origin,
      route.destination,
      route.boardingPoint,
      route.dropoffPoint,
      String(route.basePriceRwf)
    ]
      .join(" ")
      .toLowerCase()
      .includes(search);
  });
}, [operatorRoutes, routeFilter]);

const filteredUpcomingOperatorTrips = useMemo(() => {
  const search = tripFilter.trim().toLowerCase();

  return upcomingOperatorTrips.filter((trip) => {
    const matchesStatus =
      !tripStatusFilter || trip.status === tripStatusFilter;

    const matchesSearch =
      !search ||
      [
        trip.route?.origin,
        trip.route?.destination,
        trip.route?.boardingPoint,
        trip.bus?.plateNumber,
        trip.status,
        String(trip.priceRwf),
        formatDate(trip.departureTime)
      ]
        .join(" ")
        .toLowerCase()
        .includes(search);

    return matchesStatus && matchesSearch;
  });
}, [upcomingOperatorTrips, tripFilter, tripStatusFilter]);





const filteredDrivers = useMemo(() => {
  console.log("FILTER INPUT", drivers);

  const search = driverFilter.trim().toLowerCase();

  if (!search) {
    console.log("RETURNING ALL", drivers.length);
    return drivers;
  }

  const result = drivers.filter((driver) => {
    return [
      driver.fullName || "",
      driver.email || "",
      driver.phoneNumber || "",
      getDriverStatusLabel(driver)
    ]
      .join(" ")
      .toLowerCase()
      .includes(search);
  });

  console.log("FILTERED RESULT", result.length);

  return result;
}, [drivers, driverFilter]);




const filteredOperatorCommissionInvoices =
  useMemo(() => {
    const search =
      operatorCommissionInvoiceFilter
        .trim()
        .toLowerCase();

    return operatorCommissionInvoices.filter(
      (invoice) => {
        const matchesStatus =
          !operatorCommissionInvoiceStatusFilter ||
          invoice.status ===
            operatorCommissionInvoiceStatusFilter;

        const matchesSearch =
          !search ||
          [
            invoice.invoiceNumber,
            invoice.periodType,
            invoice.status,
            invoice.periodStart,
            invoice.periodEnd,
            invoice.dueDate || "",
            String(invoice.grossSalesRwf),
            String(invoice.commissionAmountRwf),
            String(invoice.amountPaidRwf),
            String(invoice.outstandingAmountRwf)
          ]
            .join(" ")
            .toLowerCase()
            .includes(search);

        return matchesStatus && matchesSearch;
      }
    );
  }, [
    operatorCommissionInvoices,
    operatorCommissionInvoiceFilter,
    operatorCommissionInvoiceStatusFilter
  ]);
  

  
const outstandingOperatorCommissionInvoices =
  useMemo(() => {
    return operatorCommissionInvoices.filter(
      (invoice) =>
        [
          "ISSUED",
          "SENT",
          "PARTIALLY_PAID",
          "OVERDUE"
        ].includes(invoice.status) &&
        invoice.outstandingAmountRwf > 0
    );
  }, [operatorCommissionInvoices]);


const latestOutstandingCommissionInvoice =
  useMemo(() => {
    return (
      [...outstandingOperatorCommissionInvoices].sort(
        (a, b) =>
          new Date(
            b.issuedAt || b.createdAt
          ).getTime() -
          new Date(
            a.issuedAt || a.createdAt
          ).getTime()
      )[0] || null
    );
  }, [outstandingOperatorCommissionInvoices]);




const operatorCommissionInvoiceTotals =
  useMemo(() => {
    return operatorCommissionInvoices.reduce(
      (totals, invoice) => {
        totals.totalCommissionRwf +=
          invoice.commissionAmountRwf;

        totals.totalPaidRwf +=
          invoice.amountPaidRwf;

        totals.totalOutstandingRwf +=
          invoice.outstandingAmountRwf;

        if (invoice.status === "OVERDUE") {
          totals.overdueCount += 1;
        }

        return totals;
      },
      {
        totalCommissionRwf: 0,
        totalPaidRwf: 0,
        totalOutstandingRwf: 0,
        overdueCount: 0
      }
    );
  }, [operatorCommissionInvoices]);






function changeSettlementView(view: DashboardView) {
  setSettlementView(view);

  if (view !== "CUSTOM") {
    const range = getDateRangeForView(view);

    setSettlementFromDate(range.from);
    setSettlementToDate(range.to);
  }
}


  
function changeDashboardView(view: DashboardView) {
  setDashboardView(view);

  if (view !== "CUSTOM") {
    const range = getDateRangeForView(view);
    setDashboardFromDate(range.from);
    setDashboardToDate(range.to);
  }
}

  async function restoreSession() {
    const savedToken = localStorage.getItem("kbus_operator_token");

    if (!savedToken) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${savedToken}`
        }
      });

      const currentUser = await response.json();

      if (
        !response.ok ||
        !["OPERATOR_ADMIN", "TRIP_STAFF"].includes(currentUser.role)
      ) {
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



  async function loadFiscalDocuments(accessToken = token) {
    if (!accessToken) return;

    const documents = await requestJson<OperatorFiscalDocument[]>(
      "/api/operators/me/fiscal-documents",
      undefined,
      accessToken
    );

    setFiscalDocuments(documents);
  }


  async function loadPaymentAccounts(
    accessToken = token
  ): Promise<OperatorPaymentAccount[]> {
    if (!accessToken) {
      return [];
    }

    const accounts = await requestJson<OperatorPaymentAccount[]>(
      "/api/payments/operator/accounts",
      undefined,
      accessToken
    );

    const safeAccounts = Array.isArray(accounts) ? accounts : [];

    setPaymentAccounts(safeAccounts);

    return safeAccounts;
  }

  async function saveAndSetPaymentAccount() {
    if (!token) return;

    if (user?.role !== "OPERATOR_ADMIN") {
      setError("Only an operator admin can set the receiving account.");
      return;
    }

    const selectedMethod = getReceivingMethodConfig(
      paymentAccountForm.receivingMethod
    );

    const accountName = paymentAccountForm.accountName.trim();

    if (!accountName) {
      setError("Enter the registered account name.");
      return;
    }

    if (
      selectedMethod.accountType === "MOMO_PHONE" &&
      !paymentAccountForm.phoneNumber.trim()
    ) {
      setError("Enter the receiving phone number.");
      return;
    }

    if (
      selectedMethod.accountType === "MOMO_MERCHANT_CODE" &&
      !paymentAccountForm.merchantCode.trim()
    ) {
      setError("Enter the merchant code.");
      return;
    }

    if (
      selectedMethod.accountType === "BANK_ACCOUNT" &&
      (!paymentAccountForm.bankName.trim() ||
        !paymentAccountForm.bankAccountNo.trim())
    ) {
      setError("Enter the bank name and bank account number.");
      return;
    }

    if (
      selectedMethod.accountType === "PROVIDER_SUB_MERCHANT" &&
      !paymentAccountForm.subMerchantId.trim()
    ) {
      setError("Enter the provider sub-merchant ID.");
      return;
    }

    if (
      selectedMethod.accountType === "MANUAL_REFERENCE" &&
      !paymentAccountForm.manualReference.trim()
    ) {
      setError("Enter the manual receiving reference.");
      return;
    }

    const confirmed = window.confirm(
      "Confirm this as the current receiving account for passenger payments?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const savedAccount = await requestJson<OperatorPaymentAccount>(
        "/api/payments/operator/accounts",
        {
          method: "POST",
          body: JSON.stringify({
            provider: selectedMethod.provider,
            accountType: selectedMethod.accountType,
            accountName,
            phoneNumber:
              paymentAccountForm.phoneNumber.trim() || undefined,
            merchantCode:
              paymentAccountForm.merchantCode.trim() || undefined,
            bankName:
              paymentAccountForm.bankName.trim() || undefined,
            bankAccountNo:
              paymentAccountForm.bankAccountNo.trim() || undefined,
            subMerchantId:
              paymentAccountForm.subMerchantId.trim() || undefined,
            manualReference:
              paymentAccountForm.manualReference.trim() || undefined,
            isDefault: true
          })
        },
        token
      );

      await requestJson<OperatorPaymentAccount>(
        `/api/payments/operator/accounts/${savedAccount.id}/default`,
        {
          method: "PATCH"
        },
        token
      );

      setMessage("Payment receiving account confirmed and set.");

      setPaymentAccountForm({
        receivingMethod: "MTN_MOMO_PHONE",
        accountName: "",
        phoneNumber: "",
        merchantCode: "",
        bankName: "",
        bankAccountNo: "",
        subMerchantId: "",
        manualReference: ""
      });

      await loadPaymentAccounts(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to set payment receiving account."
      );
    } finally {
      setLoading(false);
    }
  }

  async function setDefaultPaymentAccount(account: OperatorPaymentAccount) {
    if (!token) return;

    if (user?.role !== "OPERATOR_ADMIN") {
      setError("Only an operator admin can choose the receiving account.");
      return;
    }

    if (!account.isActive) {
      setError("This account is not active.");
      return;
    }

    const confirmed = window.confirm(
      `Use ${getPaymentAccountName(account)} — ${getPaymentAccountIdentifier(
        account
      )} as the current receiving account?`
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson<OperatorPaymentAccount>(
        `/api/payments/operator/accounts/${account.id}/default`,
        {
          method: "PATCH"
        },
        token
      );

      setMessage("Current payment receiving account updated.");
      await loadPaymentAccounts(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update payment receiving account."
      );
    } finally {
      setLoading(false);
    }
  }

  async function deactivatePaymentAccount(accountId: string) {
    if (!token) return;

    const confirmed = window.confirm(
      "Remove this payment receiving account from active use?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson<OperatorPaymentAccount>(
        `/api/payments/operator/accounts/${accountId}`,
        {
          method: "DELETE"
        },
        token
      );

      setMessage("Payment receiving account removed.");
      await loadPaymentAccounts(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove payment account."
      );
    } finally {
      setLoading(false);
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

      if (!["OPERATOR_ADMIN", "TRIP_STAFF"].includes(result.user.role)) {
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

      await loadDashboard(
        result.accessToken,
        result.user.operatorId,
        result.user.role
      );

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
    operatorId = user?.operatorId || "",
    role = user?.role || ""
  ) {
    if (!operatorId) return;

    setLoading(true);
    setError("");
    setMessage("");

    const isStaffRequest = role === "TRIP_STAFF";

    try {
      const [operatorData, busesData, routesData, tripsData] = await Promise.all([
        requestJson<Operator>("/api/operators/me", undefined, accessToken),
        requestJson<Bus[]>("/api/buses", undefined, accessToken),
        requestJson<RouteItem[]>("/api/routes", undefined, accessToken),
        requestJson<Trip[]>("/api/trips", undefined, accessToken)
      ]);

      setOperator(operatorData);
      setBuses(busesData);
      setRoutes(routesData);
      setTrips(tripsData);

      await loadPaymentAccounts(accessToken);
      await loadFiscalDocuments(accessToken);

      if (isStaffRequest) {
        setSettlement(null);
        setDrivers([]);
        setDriverInvitations([]);
        setOperatorCommissionInvoices([]);
        setSelectedOperatorCommissionInvoice(null);
        return;
      }

      await loadSettlement(
        accessToken,
        operatorId,
        settlementFromDate,
        settlementToDate
      );

      await Promise.all([
        loadDrivers(accessToken),
        loadDriverInvitations(accessToken)
      ]);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load dashboard";

      if (errorMessage.includes("401") || errorMessage.includes("403")) {
        if (role === "TRIP_STAFF") {
          setError("");
          return;
        }

        logout();
        setError("Session expired or not authorized. Please login again.");
        return;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }


  async function loadSettlement(
    accessToken = token,
    operatorId = user?.operatorId || "",
    from = settlementFromDate,
    to = settlementToDate
  ) {
    if (!accessToken || !operatorId || !from || !to) {
      return;
    }

    setSettlementLoading(true);

    try {
      const query = new URLSearchParams({
        from,
        to
      });

      const result = await requestJson<SettlementResponse>(
        `/api/operators/${operatorId}/settlement?${query.toString()}`,
        undefined,
        accessToken
      );

      setSettlement(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load settlement information."
      );
    } finally {
      setSettlementLoading(false);
    }
  }







  async function changePassword() {
    if (!token) return;

    if (!currentPassword.trim()) {
      setError("Enter your current password.");
      return;
    }

    // 1. Check password length
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    // 2. Check confirm password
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
      setConfirmNewPassword(""); // <-- reset confirm field
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change password.");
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
      setBusForm({
        plateNumber: "",
        capacity: "28",
        busType: "Coaster",
        amenities: ""
      });

      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create bus");
    } finally {
      setLoading(false);
    }
  }

  async function editBus(bus: Bus) {
    const plateNumber = window.prompt("Plate number:", bus.plateNumber);
    if (plateNumber === null) return;

    const capacityInput = window.prompt("Bus capacity:", String(bus.capacity));
    if (capacityInput === null) return;

    const busType = window.prompt("Bus type:", bus.busType || "");
    if (busType === null) return;

    const amenitiesInput = window.prompt(
      "Amenities comma separated:",
      Array.isArray(bus.amenities) ? bus.amenities.join(", ") : ""
    );
    if (amenitiesInput === null) return;

    const capacity = Number(capacityInput);

    if (!Number.isFinite(capacity) || capacity <= 0) {
      setError("Bus capacity must be a valid number greater than zero.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/buses/${bus.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          plateNumber: plateNumber.trim(),
          capacity,
          busType: busType.trim(),
          amenities: amenitiesInput.trim()
        })
      });

      setMessage("Bus updated successfully.");
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update bus.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteBus(busId: string) {
    const confirmed = window.confirm(
      "Delete this bus? It will be hidden from future use. If it has active trips, the API will block this action."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/buses/${busId}`, {
        method: "DELETE"
      });

      setMessage("Bus deleted successfully.");
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete bus.");
    } finally {
      setLoading(false);
    }
  }


  function openStopRequestHelper(typedValue: string) {
    setStopRequestModal({
      isOpen: true,
      requestedName: typedValue,
      requestedProvince: "",
      requestedDistrict: "",
      requestedAliases: "",
      requestedNote: ""
    });
  }

  async function createRoute() {
    if (!user?.operatorId) {
      setError("Operator account is not linked to an operator.");
      return;
    }

    const finalOrigin = routeForm.origin.trim();
    const finalDestination = routeForm.destination.trim();
    const finalBoardingPoint = routeForm.boardingPoint.trim();
    const finalDropoffPoint = routeForm.dropoffPoint.trim();

    if (!finalOrigin || !finalDestination) {
      setError("Choose or enter origin and destination.");
      return;
    }

    if (finalOrigin.trim().toLowerCase() === finalDestination.trim().toLowerCase()) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    if (!finalBoardingPoint) {
      setError("Choose or enter a boarding point.");
      return;
    }

    const basePrice = Number(routeForm.basePriceRwf);

    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      setError("Base price must be a valid amount greater than zero.");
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
          origin: finalOrigin,
          originStopId: routeForm.originStopId || undefined,
          destination: finalDestination,
          destinationStopId: routeForm.destinationStopId || undefined,
          boardingPoint: finalBoardingPoint,
          boardingStopId: routeForm.boardingStopId || undefined,
          dropoffPoint: finalDropoffPoint,
          dropoffStopId: routeForm.dropoffStopId || undefined,
          estimatedMinutes: routeForm.estimatedMinutes.trim()
            ? Number(routeForm.estimatedMinutes)
            : undefined,
          basePriceRwf: basePrice
        })
      });

      setMessage("Route created successfully.");

      setRouteForm({
        origin: "",
        originStopId: "",
        destination: "",
        destinationStopId: "",
        boardingPoint: "",
        boardingStopId: "",
        dropoffPoint: "",
        dropoffStopId: "",
        estimatedMinutes: "",
        basePriceRwf: "5000"
      });

      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create route");
    } finally {
      setLoading(false);
    }
  }

  async function editRoute(route: RouteItem) {
    const basePriceInput = window.prompt(
      "Base price RWF:",
      String(route.basePriceRwf)
    );
    if (basePriceInput === null) return;

    const estimatedMinutesInput = window.prompt(
      "Estimated minutes optional:",
      route.estimatedMinutes ? String(route.estimatedMinutes) : ""
    );
    if (estimatedMinutesInput === null) return;

    const basePriceRwf = Number(basePriceInput);

    if (!Number.isFinite(basePriceRwf) || basePriceRwf <= 0) {
      setError("Base price must be a valid amount greater than zero.");
      return;
    }

    const estimatedMinutes = estimatedMinutesInput.trim()
      ? Number(estimatedMinutesInput)
      : undefined;

    if (
      estimatedMinutesInput.trim() &&
      (!Number.isFinite(estimatedMinutes) || Number(estimatedMinutes) <= 0)
    ) {
      setError("Estimated minutes must be a valid number greater than zero.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/routes/${route.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          basePriceRwf,
          estimatedMinutes
        })
      });

      setMessage("Route updated successfully.");
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update route.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteRoute(routeId: string) {
    const confirmed = window.confirm(
      "Delete this route? It will be hidden from future use. If it has active trips, the API will block this action."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestJson(`/api/routes/${routeId}`, {
        method: "DELETE"
      });

      setMessage("Route deleted successfully.");
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete route.");
    } finally {
      setLoading(false);
    }
  }




  async function submitStopRequest() {
    if (!token) {
      setError("Login required.");
      return;
    }

    const requestedName = stopRequestModal.requestedName.trim();

    if (requestedName.length < 2) {
      setError("Stop name must be at least 2 characters.");
      return;
    }

    setSubmittingStopRequest(true);
    setError("");
    setMessage("");

    try {
      const aliases = stopRequestModal.requestedAliases
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      await requestJson("/api/operator/stop-requests", {
        method: "POST",
        body: JSON.stringify({
          requestedName,
          requestedProvince: stopRequestModal.requestedProvince.trim() || undefined,
          requestedDistrict: stopRequestModal.requestedDistrict.trim() || undefined,
          requestedAliases: aliases,
          requestedNote: stopRequestModal.requestedNote.trim() || undefined
        })
      });

      setMessage(
        `Stop request for "${requestedName}" was sent for admin approval.`
      );

      setStopRequestModal({
        isOpen: false,
        requestedName: "",
        requestedProvince: "",
        requestedDistrict: "",
        requestedAliases: "",
        requestedNote: ""
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit stop request."
      );
    } finally {
      setSubmittingStopRequest(false);
    }
  }










  function buildTripPayload(): CreateTripPayload | null {
    if (!user?.operatorId) {
      setError("Operator account is not linked to an operator.");
      return null;
    }

    if (!tripForm.routeId || !tripForm.busId) {
      setError("Create or select a route and bus before publishing a trip.");
      return null;
    }

    if (!tripForm.departureDate || !tripForm.departureTime) {
      setError("Choose a departure date and departure time.");
      return null;
    }

    if (!selectedTripRoute) {
      setError("Select a route before publishing.");
      return null;
    }

    const price = selectedTripRoute.basePriceRwf;

    if (!Number.isFinite(price) || price <= 0) {
      setError("Selected route does not have a valid base price.");
      return null;
    }

    const seatsToSell = tripForm.capacity.trim()
      ? Number(tripForm.capacity)
      : selectedTripBus?.capacity || 0;

    if (!Number.isFinite(seatsToSell) || seatsToSell <= 0) {
      setError("Seats to sell must be a valid number greater than zero.");
      return null;
    }

    if (selectedTripBus && seatsToSell > selectedTripBus.capacity) {
      setError(
        `Seats to sell cannot exceed bus capacity of ${selectedTripBus.capacity}.`
      );
      return null;
    }

    const departureTimeIso = combineDateAndTimeToIso(
      tripForm.departureDate,
      tripForm.departureTime
    );

    if (new Date(departureTimeIso).getTime() <= Date.now()) {
      setError("Departure time must be in the future.");
      return null;
    }

    const bookingClosesAtIso = subtractMinutesFromIso(
      departureTimeIso,
      Number(tripForm.bookingClosesMinutesBefore)
    );

    return {
      operatorId: user.operatorId,
      routeId: tripForm.routeId,
      busId: tripForm.busId,
      departureTime: departureTimeIso,
      bookingClosesAt: bookingClosesAtIso,
      priceRwf: price,
      capacity: seatsToSell
    };
  }

  async function openPublishTripModal() {
    if (!token) {
      setError("Login required.");
      return;
    }

    setError("");
    setMessage("");

    const payload = buildTripPayload();

    if (!payload) return;

    try {
      const accounts = await loadPaymentAccounts(token);

      const currentAccount =
        accounts.find(
          (account) => account.isActive && account.isDefault
        ) || null;

      if (!currentAccount) {
        setError(
          user?.role === "TRIP_STAFF"
            ? "This trip cannot be published because no receiving account is set. Contact your operator admin."
            : "This trip cannot be published because no receiving account is set. Open Account and set where passenger payments will be received."
        );
        return;
      }

      setPendingTripPayload(payload);
      setPublishPaymentAccount(currentAccount);
      setPublishPaymentConfirmed(false);
      setPublishTripModalOpen(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not check the receiving account."
      );
    }
  }

  async function confirmPublishTrip() {
    if (!token || !pendingTripPayload || !publishPaymentAccount) {
      return;
    }

    if (!publishPaymentConfirmed) {
      setError("Confirm that you reviewed the receiving account.");
      return;
    }

    setPublishingTrip(true);
    setError("");
    setMessage("");

    try {
      const accounts = await loadPaymentAccounts(token);

      const currentAccount =
        accounts.find(
          (account) => account.isActive && account.isDefault
        ) || null;

      if (!currentAccount) {
        throw new Error(
          "No receiving account is currently set. Review the Account section before publishing."
        );
      }

      if (currentAccount.id !== publishPaymentAccount.id) {
        setPublishPaymentAccount(currentAccount);
        setPublishPaymentConfirmed(false);

        throw new Error(
          "The receiving account changed. Review the current account before publishing."
        );
      }

      await requestJson("/api/trips", {
        method: "POST",
        body: JSON.stringify(pendingTripPayload)
      });

      setMessage("Trip published successfully and is now searchable by passengers.");

      setTripForm({
        routeId: "",
        busId: "",
        capacity: "",
        departureDate: getTodayDateInputValue(),
        departureTime: "08:00",
        bookingClosesMinutesBefore: "30"
      });

      setPublishTripModalOpen(false);
      setPendingTripPayload(null);
      setPublishPaymentAccount(null);
      setPublishPaymentConfirmed(false);

      await loadDashboard(token, user?.operatorId || "", user?.role || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to publish trip."
      );
    } finally {
      setPublishingTrip(false);
    }
  }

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
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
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
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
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
      await loadDashboard(token, user?.operatorId || "", user?.role || "");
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


  async function loadOperatorCommissionInvoices(
    accessToken = token
  ) {
    if (!accessToken) return;

    setOperatorCommissionInvoicesLoading(true);

    try {
      const result =
        await requestJson<OperatorCommissionInvoice[]>(
          "/api/operators/me/commission-invoices",
          undefined,
          accessToken
        );

      setOperatorCommissionInvoices(
        Array.isArray(result) ? result : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load commission invoices."
      );
    } finally {
      setOperatorCommissionInvoicesLoading(false);
    }
  }


  async function openOperatorCommissionInvoice(
    invoiceId: string,
    accessToken = token
  ) {
    if (!accessToken) return;

    if (
      selectedOperatorCommissionInvoice?.id ===
      invoiceId
    ) {
      setSelectedOperatorCommissionInvoice(null);
      return;
    }

    setOperatorCommissionInvoiceDetailLoading(true);
    setError("");

    try {
      const result =
        await requestJson<OperatorCommissionInvoiceDetail>(
          `/api/operators/me/commission-invoices/${invoiceId}`,
          undefined,
          accessToken
        );

      setSelectedOperatorCommissionInvoice(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load invoice details."
      );
    } finally {
      setOperatorCommissionInvoiceDetailLoading(false);
    }
   }


  async function downloadOperatorCommissionInvoicePdf(
    invoice: OperatorCommissionInvoice
  ) {
    if (!token) {
      setError("Login required.");
      return;
    }

    setDownloadingOperatorInvoiceId(invoice.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/operators/me/commission-invoices/${invoice.id}/pdf`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        let message = "Could not download the commission invoice.";

        try {
          const data = await response.json();

          if (Array.isArray(data?.message)) {
            message = data.message.join(", ");
          } else if (typeof data?.message === "string") {
            message = data.message;
          }
        } catch {
          // Keep the fallback message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `${invoice.invoiceNumber}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(objectUrl);
      }, 1000);

      setMessage(
        `Invoice ${invoice.invoiceNumber} downloaded successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not download the commission invoice."
      );
    } finally {
      setDownloadingOperatorInvoiceId(null);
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
      await loadDriverInvitations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not revoke invitation.");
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
          ? "Staff enabled for this operator."
          : "Staff disabled for this operator."
      );
      await loadDrivers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update Staff status."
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


            
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Forgot Password?
              </button>
            </div>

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

            {canSeeSensitiveOperatorTabs && (
              <button
                onClick={() => setActiveTab("ACCOUNT")}
                className="rounded-2xl bg-slate-800 px-5 py-3 font-bold text-white hover:bg-slate-700"
              >
                Account
              </button>
            )}

            <button
              onClick={logout}
              className="rounded-2xl bg-slate-800 px-5 py-3 font-bold text-white hover:bg-slate-700"
            >
              Logout
            </button>
          </div>
        </div>

        

        <div className="mb-8 flex flex-wrap gap-3">
          <TabButton
            label="Overview"
            active={activeTab === "OVERVIEW"}
            onClick={() => {
              setError("");
              setMessage("");
              setActiveTab("OVERVIEW");
            }}
          />

          <TabButton
            label="Trips"
            active={activeTab === "TRIPS"}
            onClick={() => {
              setError("");
              setMessage("");
              setActiveTab("TRIPS");
            }}
          />

        {canSeeSensitiveOperatorTabs && (
          <TabButton
            label="Operator Staff"
            active={activeTab === "DRIVERS"}
            onClick={() => {
              setError("");
              setMessage("");
              setActiveTab("DRIVERS");
            }}
          />
        )}

        {canSeeSensitiveOperatorTabs && (
          <TabButton
            label="Settlement"
            active={activeTab === "SETTLEMENT"}
            onClick={() => {
              setError("");
              setMessage("");
              setActiveTab("SETTLEMENT");
            }}
          />
        )}

          <TabButton
            active={activeTab === "FISCAL"}
            label="Fiscal"
            onClick={() => {
              setError("");
              setMessage("");
              setActiveTab("FISCAL");
            }}
          />




          {/* <TabButton
            label="Account"
            active={activeTab === "ACCOUNT"}
            onClick={() => {
              setError("");
              setMessage("");
              setActiveTab("ACCOUNT");
            }}
          /> */}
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




        {stopRequestModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-300">
                    Request New Stop
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-white">
                    Add missing location
                  </h2>

                  <p className="mt-2 text-sm font-semibold text-slate-400">
                    This request goes to platform admin for correction and approval.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setStopRequestModal({
                      isOpen: false,
                      requestedName: "",
                      requestedProvince: "",
                      requestedDistrict: "",
                      requestedAliases: "",
                      requestedNote: ""
                    })
                  }
                  className="rounded-xl bg-slate-800 px-3 py-2 text-sm font-black text-white hover:bg-slate-700"
                >
                  ×
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <Field
                  label="Requested Stop Name"
                  value={stopRequestModal.requestedName}
                  onChange={(value: string) =>
                    setStopRequestModal({
                      ...stopRequestModal,
                      requestedName: value
                    })
                  }
                  placeholder="Example: Nyamuyumba"
                />

                <Field
                  label="Province Optional"
                  value={stopRequestModal.requestedProvince}
                  onChange={(value: string) =>
                    setStopRequestModal({
                      ...stopRequestModal,
                      requestedProvince: value
                    })
                  }
                  placeholder="Example: Western Province"
                />

                <Field
                  label="District / Area Optional"
                  value={stopRequestModal.requestedDistrict}
                  onChange={(value: string) =>
                    setStopRequestModal({
                      ...stopRequestModal,
                      requestedDistrict: value
                    })
                  }
                  placeholder="Example: Rubavu"
                />

                <Field
                  label="Other Names / Misspellings Optional"
                  value={stopRequestModal.requestedAliases}
                  onChange={(value: string) =>
                    setStopRequestModal({
                      ...stopRequestModal,
                      requestedAliases: value
                    })
                  }
                  placeholder="Example: nyamyumba, nyamyuba, nyamumba"
                />

                <Field
                  label="Note Optional"
                  value={stopRequestModal.requestedNote}
                  onChange={(value: string) =>
                    setStopRequestModal({
                      ...stopRequestModal,
                      requestedNote: value
                    })
                  }
                  placeholder="Why do you need this stop?"
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={submitStopRequest}
                  disabled={submittingStopRequest}
                  className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-black text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submittingStopRequest ? "Sending..." : "Send Request"}
                </button>

                <button
                  type="button"
                  disabled={submittingStopRequest}
                  onClick={() =>
                    setStopRequestModal({
                      isOpen: false,
                      requestedName: "",
                      requestedProvince: "",
                      requestedDistrict: "",
                      requestedAliases: "",
                      requestedNote: ""
                    })
                  }
                  className="rounded-2xl bg-slate-800 px-5 py-3 text-sm font-black text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}







        {publishTripModalOpen &&
          publishPaymentAccount &&
          pendingTripPayload && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4">
              <div className="w-full max-w-xl rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-300">
                      Confirm Trip Publication
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-white">
                      Review receiving account
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={publishingTrip}
                    onClick={() => {
                      setPublishTripModalOpen(false);
                      setPendingTripPayload(null);
                      setPublishPaymentAccount(null);
                      setPublishPaymentConfirmed(false);
                    }}
                    className="rounded-xl bg-slate-800 px-3 py-2 font-black text-white hover:bg-slate-700 disabled:opacity-60"
                  >
                    ×
                  </button>
                </div>

                <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-black uppercase text-slate-500">
                    Trip
                  </p>

                  <p className="mt-2 font-black text-white">
                    {getRouteOriginLabel(selectedTripRoute)} →{" "}
                    {getRouteDestinationLabel(selectedTripRoute)}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Departure: {formatDate(pendingTripPayload.departureTime)}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Bus: {selectedTripBus?.plateNumber || "N/A"}
                  </p>

                  <p className="mt-1 text-sm font-bold text-emerald-300">
                    Price: {formatRwf(pendingTripPayload.priceRwf)}
                  </p>
                </div>

                <div className="mt-4 rounded-2xl border border-emerald-800 bg-emerald-950/40 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
                    Passenger payments will currently go to
                  </p>

                  <p className="mt-2 text-lg font-black text-white">
                    {getPaymentAccountName(publishPaymentAccount)}
                  </p>

                  <p className="mt-1 text-sm font-bold text-emerald-200">
                    {publishPaymentAccount.provider}
                  </p>

                  <p className="mt-1 text-sm text-emerald-100">
                    {getPaymentAccountIdentifier(publishPaymentAccount)}
                  </p>

                  <p className="mt-2 text-xs font-bold text-emerald-300">
                    CURRENT RECEIVING ACCOUNT
                  </p>
                </div>

                <div className="mt-4 rounded-2xl border border-amber-800 bg-amber-950/30 p-4 text-sm text-amber-100">
                  New passenger payments use the current receiving account. If the operator admin changes it later, payments created afterward will use the new account.
                </div>

                <label className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <input
                    type="checkbox"
                    checked={publishPaymentConfirmed}
                    onChange={(event) =>
                      setPublishPaymentConfirmed(event.target.checked)
                    }
                    className="mt-1"
                  />

                  <span className="text-sm font-semibold text-slate-300">
                    I have reviewed where passenger payments will be received and confirm this trip can be published.
                  </span>
                </label>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    onClick={confirmPublishTrip}
                    disabled={publishingTrip || !publishPaymentConfirmed}
                  >
                    {publishingTrip ? "Publishing..." : "Confirm & Publish Trip"}
                  </Button>

                  <Button
                    variant="secondary"
                    disabled={publishingTrip}
                    onClick={() => {
                      setPublishTripModalOpen(false);
                      setPendingTripPayload(null);
                      setPublishPaymentAccount(null);
                      setPublishPaymentConfirmed(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}








        {loading && (
          <div className="mb-4 rounded-2xl border border-blue-800 bg-blue-950 p-4 text-sm font-bold text-blue-200">
            Loading...
          </div>
        )}

        {activeTab === "OVERVIEW" && (
          <>
            <div className="mb-6 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-300">
                    Dashboard Period
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {isTripStaff
                      ? "Showing only trips and sales created by you."
                      : "Showing operator-wide trips and sales."}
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
                            ? "bg-blue-600 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
                    <span className="text-xs font-bold text-slate-400">
                      From Date
                    </span>
                    <input
                      type="date"
                      value={dashboardFromDate}
                      onChange={(event) => setDashboardFromDate(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                    />
                  </label>

                  <label>
                    <span className="text-xs font-bold text-slate-400">
                      To Date
                    </span>
                    <input
                      type="date"
                      value={dashboardToDate}
                      onChange={(event) => setDashboardToDate(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                    />
                  </label>
                </div>
              )}

              <p className="mt-4 text-xs font-semibold text-slate-500">
                Active range: {dashboardFromDate} → {dashboardToDate}
              </p>
            </div>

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
                value={String(dateFilteredOperatorTrips.length)}
                description={
                  isTripStaff
                    ? "Trips you created in the selected period"
                    : "Operator trips in the selected period"
                }
              />

              <MetricCard
                label="Confirmed Tickets"
                value={String(overviewConfirmedTickets)}
                description="Confirmed booked seats in the selected period"
              />

              <MetricCard
                label="Held Seats"
                value={String(overviewHeldSeats)}
                description="Temporary reserved seats in the selected period"
              />

              <MetricCard
                label="Gross Sales"
                value={formatRwf(overviewGrossSalesRwf)}
                description={
                  isTripStaff
                    ? "Ticket sales generated by your trips"
                    : "Ticket sales in selected period"
                }
              />

              {canSeeSensitiveOperatorTabs && (
                <MetricCard
                  label="Drivers"
                  value={String(drivers.length)}
                  description="Accepted driver accounts linked to this operator"
                />
              )}

              {canSeeSensitiveOperatorTabs && settlement && (
                <MetricCard
                  label="All-Time Operator Payout"
                  value={formatRwf(settlement.summary.operatorPayoutRwf)}
                  description="Settlement summary from backend"
                />
              )}
            </div>

            {/* {canSeeSensitiveOperatorTabs && settlement && (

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
            )} */}
          </>
        )}

        {activeTab === "TRIPS" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6">
              {/* 13. Bus/route management restored for all trip staff */}
              <Panel title="Create Bus">
                <Field
                  label="Plate Number"
                  value={busForm.plateNumber}
                  onChange={(value: string) =>
                    setBusForm({ ...busForm, plateNumber: value })
                  }
                />

                <Field
                  label="Capacity"
                  value={busForm.capacity}
                  onChange={(value: string) =>
                    setBusForm({ ...busForm, capacity: value })
                  }
                />

                <Field
                  label="Bus Type"
                  value={busForm.busType}
                  onChange={(value: string) =>
                    setBusForm({ ...busForm, busType: value })
                  }
                />

                <Field
                  label="Amenities"
                  value={busForm.amenities}
                  onChange={(value: string) =>
                    setBusForm({ ...busForm, amenities: value })
                  }
                  placeholder="Example: AC, USB Charging, Luggage Rack"
                />

                <div className="mt-4">
                  <Button onClick={createBus} disabled={loading}>
                    Create Bus
                  </Button>
                </div>
              </Panel>

              <Field
                label="Filter Buses"
                value={busFilter}
                onChange={setBusFilter}
                placeholder="Search plate, type, amenities..."
              />  

              <ListPanel title="Registered Buses">
                {filteredOperatorBuses.length === 0 ? (
                  <EmptyText>No registered buses found.</EmptyText>
                ) : (
                  filteredOperatorBuses.map((bus) => (
                    <div
                      key={bus.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm"
                    >
                      <p className="font-black text-slate-200">
                        {bus.plateNumber}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Type: {bus.busType || "N/A"} · Capacity: {bus.capacity} seats
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Amenities:{" "}
                        {Array.isArray(bus.amenities)
                          ? bus.amenities.join(", ") || "N/A"
                          : "N/A"}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => editBus(bus)}
                          disabled={loading}
                          className="rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Edit Bus
                        </button>

                        <button
                          onClick={() => deleteBus(bus.id)}
                          disabled={loading}
                          className="rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Delete Bus
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </ListPanel>

              <Panel title="Create Route">
                <StopSearchField
                  label="Origin"
                  value={routeForm.origin}
                  selectedStopId={routeForm.originStopId}
                  apiBaseUrl={API_BASE_URL}
                  placeholder="Example: Nyabugogo, Kigali, Musanze..."
                  helperText="Choose a clean approved stop from the database."
                  onChange={(value: string, stop: StopOption | null) =>
                    setRouteForm({
                      ...routeForm,
                      origin: value,
                      originStopId: stop?.id || ""
                    })
                  }
                  onRequestStop={openStopRequestHelper}
                />

                <StopSearchField
                  label="Destination"
                  value={routeForm.destination}
                  selectedStopId={routeForm.destinationStopId}
                  apiBaseUrl={API_BASE_URL}
                  placeholder="Example: Musanze, Rubavu, Huye, Kamembe..."
                  helperText="Destination should be an approved stop."
                  onChange={(value: string, stop: StopOption | null) =>
                    setRouteForm({
                      ...routeForm,
                      destination: value,
                      destinationStopId: stop?.id || ""
                    })
                  }
                  onRequestStop={openStopRequestHelper}
                />

                <StopSearchField
                  label="Boarding Point"
                  value={routeForm.boardingPoint}
                  selectedStopId={routeForm.boardingStopId}
                  apiBaseUrl={API_BASE_URL}
                  placeholder="Example: Nyabugogo Bus Station, Remera Bus Station..."
                  helperText="Where passengers board the bus."
                  onChange={(value: string, stop: StopOption | null) =>
                    setRouteForm({
                      ...routeForm,
                      boardingPoint: value,
                      boardingStopId: stop?.id || ""
                    })
                  }
                  onRequestStop={openStopRequestHelper}
                />

                <StopSearchField
                  label="Drop-off Point"
                  value={routeForm.dropoffPoint}
                  selectedStopId={routeForm.dropoffStopId}
                  apiBaseUrl={API_BASE_URL}
                  placeholder="Example: Musanze Bus Park, Rubavu Main Station..."
                  helperText="Where passengers get off."
                  onChange={(value: string, stop: StopOption | null) =>
                    setRouteForm({
                      ...routeForm,
                      dropoffPoint: value,
                      dropoffStopId: stop?.id || ""
                    })
                  }
                  onRequestStop={openStopRequestHelper}
                />

                <Field
                  label="Estimated Minutes Optional"
                  value={routeForm.estimatedMinutes}
                  onChange={(value: string) =>
                    setRouteForm({ ...routeForm, estimatedMinutes: value })
                  }
                  placeholder="Example: 120"
                />

                <Field
                  label="Base Price RWF"
                  value={routeForm.basePriceRwf}
                  onChange={(value: string) =>
                    setRouteForm({ ...routeForm, basePriceRwf: value })
                  }
                  placeholder="Example: 5000"
                />

                <ActionButton disabled={loading} onClick={createRoute}>
                  Create Route
                </ActionButton>
              </Panel>

              <Field
                label="Filter Routes"
                value={routeFilter}
                onChange={setRouteFilter}
                placeholder="Search origin, destination, boarding, price..."
              />

              <ListPanel title="Operational Routes">
                {filteredOperatorRoutes.length === 0 ? (
                  <EmptyText>No operational routes found.</EmptyText>
                ) : (
                  filteredOperatorRoutes.map((route) => (
                    <div
                      key={route.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm"
                    >
                      <p className="font-black text-slate-200">
                        {getRouteOriginLabel(route)} → {getRouteDestinationLabel(route)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Boarding: {getRouteBoardingLabel(route)} · Drop-off: {getRouteDropoffLabel(route)}
                        {/* {route.dropoffPoint || "N/A"} */}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Estimated: {route.estimatedMinutes || "N/A"} minutes
                      </p>

                      <p className="mt-2 text-sm font-bold text-emerald-300">
                        Base Price: {formatRwf(route.basePriceRwf)}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => editRoute(route)}
                          disabled={loading}
                          className="rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Edit Route
                        </button>

                        <button
                          onClick={() => deleteRoute(route.id)}
                          disabled={loading}
                          className="rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Delete Route
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </ListPanel>
            </div>

            <div className="space-y-6 lg:col-span-2">
              <Panel title="Create Trip">
                <div className="grid gap-4 md:grid-cols-2">
                  <SelectField
                    label="Route"
                    value={tripForm.routeId}
                    onChange={(value: string) =>
                      setTripForm({ ...tripForm, routeId: value })
                    }
                    options={[
                      { label: "Select route", value: "" },
                      ...operatorRoutes.map((route) => ({
                        label: `${getRouteOriginLabel(route)}(${getRouteBoardingLabel(route)})→ ${getRouteDestinationLabel(route)}(${getRouteDestinationLabel(route)}) `,
                        value: route.id
                      }))
                    ]}
                  />

                  <SelectField
                    label="Bus Asset"
                    value={tripForm.busId}
                    onChange={(value: string) =>
                      setTripForm({ ...tripForm, busId: value })
                    }
                    options={[
                      { label: "Select bus", value: "" },
                      ...operatorBuses.map((bus) => ({
                        label: `${bus.plateNumber} (${bus.capacity} seats)`,
                        value: bus.id
                      }))
                    ]}
                  />

                  <Field
                    label="Departure Date"
                    type="date"
                    value={tripForm.departureDate}
                    onChange={(value: string) =>
                      setTripForm({ ...tripForm, departureDate: value })
                    }
                  />

                  <Field
                    label="Departure Time"
                    type="time"
                    value={tripForm.departureTime}
                  
                    onChange={(value: string) =>
                      setTripForm({ ...tripForm, departureTime: value })
                    }
                  />

                  <SelectField
                    label="Booking Closes"
                    value={tripForm.bookingClosesMinutesBefore}
                    onChange={(value: string) =>
                      setTripForm({
                        ...tripForm,
                        bookingClosesMinutesBefore: value
                      })
                    }
                    options={BOOKING_CLOSE_OPTIONS}
                  />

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

                  <div className="rounded-2xl border border-slate-700 bg-slate-950 p-4 md:col-span-2">
                    <p className="text-sm font-bold text-slate-300">
                      Trip Price
                    </p>
                    <p className="mt-1 text-xl font-black text-emerald-300">
                      {selectedTripRoute
                        ? formatRwf(selectedTripRoute.basePriceRwf)
                        : "Select a route"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Trip price is generated from the route base price to avoid mismatch.
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <Button
                    onClick={openPublishTripModal}
                    disabled={loading || publishingTrip || !paymentAccountReady}
                  >
                    {publishingTrip ? "Publishing..." : "Review & Publish Trip"}
                  </Button>
                </div>
              </Panel>


              {currentSetPaymentAccount ? (
                <div className="rounded-2xl border border-emerald-900 bg-emerald-950/40 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
                    Current Payment Destination
                  </p>

                  <p className="mt-2 font-black text-emerald-100">
                    {getPaymentAccountName(currentSetPaymentAccount)}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-emerald-200">
                    {currentSetPaymentAccount.provider} ·{" "}
                    {getPaymentAccountIdentifier(currentSetPaymentAccount)}
                  </p>

                  <p className="mt-2 text-xs text-emerald-300/80">
                    This account will be shown again before publishing.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-red-900 bg-red-950/40 p-4">
                  <p className="font-black text-red-200">
                    Trip publishing is blocked
                  </p>

                  <p className="mt-2 text-sm font-semibold text-red-300">
                    No payment receiving account is currently set.
                  </p>

                  <p className="mt-2 text-xs text-red-300/80">
                    {isTripStaff
                      ? "Contact your operator admin."
                      : "Open Account and set where passenger payments will be received."}
                  </p>
                </div>
              )}

              <div className="grid gap-3 md:grid-cols-2">
                <Field
                  label="Filter Trips"
                  value={tripFilter}
                  onChange={setTripFilter}
                  placeholder="Search route, bus, date, price..."
                />

                <SelectField
                  label="Trip Status"
                  value={tripStatusFilter}
                  onChange={setTripStatusFilter}
                  options={[
                    { label: "All statuses", value: "" },
                    { label: "OPEN", value: "OPEN" },
                    { label: "FULL", value: "FULL" },
                    { label: "CLOSED", value: "CLOSED" },
                    { label: "CANCELLED", value: "CANCELLED" },
                    { label: "DEPARTED", value: "DEPARTED" }
                  ]}
                />
              </div>

              <ListPanel title="Upcoming Operational Schedules">
                {filteredUpcomingOperatorTrips.length === 0 ? (
                  <EmptyText>No upcoming scheduled trips found.</EmptyText>
                ) : (
                  filteredUpcomingOperatorTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-black text-slate-200">
                              {getRouteOriginLabel(trip.route)} → {getRouteDestinationLabel(trip.route)}
                            </p>

                            <span className="rounded-full bg-blue-950 px-3 py-1 text-xs font-bold text-blue-200">
                              {trip.status}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            Departure: {formatDate(trip.departureTime)}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Vehicle: {trip.bus?.plateNumber || "N/A"}
                          </p>

                          {/* 14. Upcoming Trip Card metadata injection */}
                          <p className="mt-1 text-xs text-slate-500">
                            Created by: {getUserDisplayName(trip.createdByUser)}
                          </p>

                          {trip.closedByUser && (
                            <p className="mt-1 text-xs text-amber-300">
                              Closed by: {getUserDisplayName(trip.closedByUser)}
                            </p>
                          )}

                          {trip.cancelledByUser && (
                            <p className="mt-1 text-xs text-red-300">
                              Cancelled by: {getUserDisplayName(trip.cancelledByUser)}
                            </p>
                          )}

                          <p className="mt-1 text-xs font-semibold text-blue-400">
                            Seats: {trip.confirmedCount} confirmed ·{" "}
                            {trip.reservedCount} held · {trip.capacity} K-BUS seats
                          </p>

                          <p className="mt-1 text-sm font-bold text-emerald-300">
                            {formatRwf(trip.priceRwf)}
                          </p>
                        </div>

                        {(trip.status === "OPEN" || trip.status === "FULL") && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => changeTripBus(trip.id)}
                              disabled={loading}
                              className="rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Change Bus
                            </button>

                            <button
                              onClick={() => closeTrip(trip.id)}
                              disabled={loading}
                              className="rounded-xl bg-amber-700 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Close Booking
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
                      </div>
                    </div>
                  ))
                )}
              </ListPanel>

              <ListPanel title="Past History Records">
                {pastOperatorTrips.length === 0 ? (
                  <EmptyText>No historical trips available.</EmptyText>
                ) : (
                  pastOperatorTrips.slice(0, 5).map((trip) => (
                    <div
                      key={trip.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400"
                    >
                      <p className="font-medium text-slate-300">
                        {getRouteOriginLabel(trip.route)} → {getRouteDestinationLabel(trip.route)}
                      </p>

                      <p className="mt-1 text-xs">
                        Departed: {formatDate(trip.departureTime)} · Tickets Sold:{" "}
                        {trip.confirmedCount}
                      </p>

                      {/* 14. Past Trip Card metadata injection */}
                      <p className="mt-1 text-xs">
                        Created by: {getUserDisplayName(trip.createdByUser)}
                      </p>
                    </div>
                  ))
                )}
              </ListPanel>
            </div>
          </div>
        )}

        {activeTab === "DRIVERS" && (
          <div className="grid gap-6 md:grid-cols-3">
            <Panel title="Invite Staff Member">
              <Field
                label="Full Name"
                value={driverInviteForm.fullName}
                onChange={(value: string) =>
                  setDriverInviteForm({ ...driverInviteForm, fullName: value })
                }
              />

              <Field
                label="Phone Number"
                value={driverInviteForm.phoneNumber}
                onChange={(value: string) =>
                  setDriverInviteForm({
                    ...driverInviteForm,
                    phoneNumber: value
                  })
                }
              />

              <Field
                label="Email Address"
                value={driverInviteForm.email}
                onChange={(value: string) =>
                  setDriverInviteForm({ ...driverInviteForm, email: value })
                }
              />

              <SelectField
                label="Staff Role"
                value={driverInviteForm.role}
                onChange={(value: string) =>
                  setDriverInviteForm({ ...driverInviteForm, role: value })
                }
                options={[
                  { label: "Driver", value: "DRIVER" },
                  { label: "Trip Staff", value: "TRIP_STAFF" },
                  { label: "Operator Admin", value: "OPERATOR_ADMIN" }
                ]}
                
              />

              <div className="mt-4">
                <Button
                  onClick={createDriverInvitation}
                  disabled={creatingDriverInvite}
                >
                  Create Invitation
                </Button>
              </div>

              {latestInviteLink && (
                <div className="mt-4 break-all rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="text-xs font-bold text-amber-400">
                      Generated Invite Link
                    </p>

                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(latestInviteLink);
                        setMessage("Invite link copied.");
                      }}
                      className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600"
                    >
                      Copy Link
                    </button>
                  </div>

                  <code className="block select-all text-xs text-slate-300">
                    {latestInviteLink}
                  </code>
                </div>
              )}
            </Panel>

            <div className="space-y-6 md:col-span-2">

              <Field
                label="Filter Drivers"
                value={driverFilter}
                onChange={setDriverFilter}
                placeholder="Search name, email, phone, role, status..."
              />


              
              <ListPanel title="Staff Members">
                {filteredDrivers.length === 0 ? (
                  <EmptyText>No active Staff assigned.</EmptyText>
                ) : (
                  filteredDrivers.map((driver) => (
                    <div
                      key={driver.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4"
                    >
                      <div>
                        <p className="font-bold text-slate-200">
                          {driver.fullName || "Incomplete Profile"}
                        </p>

                        <p className="text-xs text-amber-400 font-bold">
                          {driver.role}
                        </p>

                        <p className="text-xs text-slate-400">
                          {driver.phoneNumber} · {driver.email}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${getDriverStatusClass(
                            driver
                          )}`}
                        >
                          {driver.membershipIsActive ? "ACTIVE" : "DISABLED"}
                        </span>
                      </div>

                      <Button
                        onClick={() =>
                          updateDriverStatus(driver.id, !driver.membershipIsActive)
                        }
                      >
                        {driver.membershipIsActive ? "Disable" : "Enable"}
                      </Button>
                    </div>
                  ))
                )}
              </ListPanel>

              <ListPanel title="Pending Staff Invitations">
                {driverInvitations.length === 0 ? (
                  <EmptyText>No open or outstanding driver invitations found.</EmptyText>
                ) : (
                  driverInvitations.map((invite) => (
                    <div
                      key={invite.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-300">
                          {invite.email}
                        </p>

                        <p className="text-slate-500">
                          Role: {invite.role} · Status: {invite.status} · Expires:
                          {formatDate(invite.expiresAt)}
                        </p>
                      </div>

                      {invite.status === "PENDING" && (
                        <Button
                          onClick={() => revokeDriverInvitation(invite.id)}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </ListPanel>
            </div>
          </div>
        )}

        {activeTab === "SETTLEMENT" && settlement && (
          <div className="space-y-6">

            {/* OUTSTANDING INVOICE BANNER */}
            {latestOutstandingCommissionInvoice && (
              <div
                className={`rounded-3xl border p-5 shadow-xl ${
                  latestOutstandingCommissionInvoice.status ===
                  "OVERDUE"
                    ? "border-red-800 bg-red-950/40"
                    : "border-amber-800 bg-amber-950/30"
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p
                      className={`text-xs font-black uppercase tracking-[0.25em] ${
                        latestOutstandingCommissionInvoice.status ===
                        "OVERDUE"
                          ? "text-red-300"
                          : "text-amber-300"
                      }`}
                    >
                      {latestOutstandingCommissionInvoice.status ===
                      "OVERDUE"
                        ? "Overdue Commission Invoice"
                        : "Commission Outstanding"}
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-white">
                      {formatRwf(
                        latestOutstandingCommissionInvoice
                          .outstandingAmountRwf
                      )}{" "}
                      owed to K-BUS
                    </h2>

                    <p className="mt-2 text-sm text-slate-300">
                      Invoice{" "}
                      <span className="font-black">
                        {
                          latestOutstandingCommissionInvoice
                            .invoiceNumber
                        }
                      </span>
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Period:{" "}
                      {formatDate(
                        latestOutstandingCommissionInvoice
                          .periodStart
                      )}{" "}
                      →{" "}
                      {formatDate(
                        latestOutstandingCommissionInvoice
                          .periodEnd
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Due:{" "}
                      {latestOutstandingCommissionInvoice
                        .dueDate
                        ? formatDate(
                            latestOutstandingCommissionInvoice
                              .dueDate
                          )
                        : "No due date"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() =>
                        openOperatorCommissionInvoice(
                          latestOutstandingCommissionInvoice.id
                        )
                      }
                    >
                      View Invoice
                    </Button>

                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        downloadOperatorCommissionInvoicePdf(
                          latestOutstandingCommissionInvoice
                        )
                      }
                      disabled={
                        downloadingOperatorInvoiceId ===
                        latestOutstandingCommissionInvoice.id
                      }
                    >
                      {downloadingOperatorInvoiceId ===
                      latestOutstandingCommissionInvoice.id
                        ? "Downloading..."
                        : "Download PDF"}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* FINANCIAL SUMMARY */}
            <Panel title="Sales & Settlement Performance">
              <p className="mb-5 text-sm text-slate-400">
                Sales received by your operator, K-BUS
                commission owed, and your remaining net
                earnings.
              </p>


              <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-sm font-black text-slate-200">
                      Sales Period
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      The sales, commission and net-earnings cards use this selected period.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        "DAILY",
                        "WEEKLY",
                        "MONTHLY",
                        "CUSTOM"
                      ] as DashboardView[]
                    ).map((view) => (
                      <button
                        key={view}
                        type="button"
                        onClick={() => changeSettlementView(view)}
                        className={`rounded-xl px-4 py-2 text-xs font-black ${
                          settlementView === view
                            ? "bg-blue-600 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {view === "DAILY"
                          ? "Daily"
                          : view === "WEEKLY"
                            ? "Weekly"
                            : view === "MONTHLY"
                              ? "Monthly"
                              : "Custom"}
                      </button>
                    ))}
                  </div>
                </div>

                {settlementView === "CUSTOM" && (
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <label>
                      <span className="text-xs font-bold text-slate-400">
                        From Date
                      </span>

                      <input
                        type="date"
                        value={settlementFromDate}
                        onChange={(event) =>
                          setSettlementFromDate(event.target.value)
                        }
                        className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                      />
                    </label>

                    <label>
                      <span className="text-xs font-bold text-slate-400">
                        To Date
                      </span>

                      <input
                        type="date"
                        value={settlementToDate}
                        onChange={(event) =>
                          setSettlementToDate(event.target.value)
                        }
                        className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                      />
                    </label>
                  </div>
                )}

                <p className="mt-4 text-xs font-semibold text-slate-500">
                  Showing sales from {settlementFromDate} to {settlementToDate}
                </p>

                {settlementLoading && (
                  <p className="mt-2 text-xs font-bold text-blue-300">
                    Refreshing settlement figures...
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Gross Ticket Sales
                  </p>

                  <p className="mt-1 text-2xl font-black text-slate-200">
                    {formatRwf(
                      settlement.summary.grossTicketSalesRwf
                    )}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Passenger payments received
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-900 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-amber-400">
                    K-BUS Commission
                  </p>

                  <p className="mt-1 text-2xl font-black text-amber-300">
                    {formatRwf(
                      settlement.summary
                        .platformCommissionRwf
                    )}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Platform fee calculated on sales
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-900 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-emerald-400">
                    Operator Net Earnings
                  </p>

                  <p className="mt-1 text-2xl font-black text-emerald-300">
                    {formatRwf(
                      settlement.summary.operatorPayoutRwf
                    )}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Gross sales less K-BUS commission
                  </p>
                </div>

                <div className="rounded-2xl border border-red-900 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-red-400">
                    Invoice Balance Due
                  </p>

                  <p className="mt-1 text-2xl font-black text-red-300">
                    {formatRwf(
                      operatorCommissionInvoiceTotals
                        .totalOutstandingRwf
                    )}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Outstanding issued invoices
                  </p>
                </div>
                <div className="rounded-2xl border border-blue-900 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-blue-400">
                    Passenger Receipts
                  </p>

                  <p className="mt-1 text-2xl font-black text-blue-300">
                    {settlement.summary.passengerReceiptCount}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Receipts generated during this period
                  </p>
                </div>
              </div>


              <div className="mt-6 border-t border-slate-800 pt-5">
                <h3 className="font-black text-slate-200">
                  Current Commission Account
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  These figures show the current invoice account and are not limited by the sales-period filter.
                </p>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Commission Invoiced
                  </p>

                  <p className="mt-1 text-xl font-black text-slate-200">
                    {formatRwf(
                      operatorCommissionInvoiceTotals.totalCommissionRwf
                    )}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Commission Paid
                  </p>

                  <p className="mt-1 text-xl font-black text-emerald-300">
                    {formatRwf(
                      operatorCommissionInvoiceTotals.totalPaidRwf
                    )}
                  </p>
                </div>

                <div className="rounded-2xl border border-red-900 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-red-400">
                    Current Balance Due
                  </p>

                  <p className="mt-1 text-xl font-black text-red-300">
                    {formatRwf(
                      operatorCommissionInvoiceTotals.totalOutstandingRwf
                    )}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Overdue Invoices
                  </p>

                  <p className="mt-1 text-xl font-black text-red-300">
                    {operatorCommissionInvoiceTotals.overdueCount}
                  </p>
                </div>
              </div>
            </Panel>

            {/* COMMISSION INVOICE HISTORY */}
            <ListPanel title="Commission Invoices from K-BUS">
              <p className="mb-4 text-sm text-slate-400">
                These invoices are issued by K-BUS for
                platform commission on successful ticket
                sales.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Filter Invoices"
                  value={operatorCommissionInvoiceFilter}
                  onChange={
                    setOperatorCommissionInvoiceFilter
                  }
                  placeholder="Invoice number, date, period, status..."
                />

                <SelectField
                  label="Invoice Status"
                  value={
                    operatorCommissionInvoiceStatusFilter
                  }
                  onChange={
                    setOperatorCommissionInvoiceStatusFilter
                  }
                  options={[
                    {
                      label: "All statuses",
                      value: ""
                    },
                    {
                      label: "Outstanding",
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
                    }
                  ]}
                />
              </div>

              <div className="mt-5 space-y-4">
                {operatorCommissionInvoicesLoading ? (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center text-slate-400">
                    Loading commission invoices...
                  </div>
                ) : filteredOperatorCommissionInvoices.length ===
                  0 ? (
                  <EmptyText>
                    No commission invoices match the current
                    filter.
                  </EmptyText>
                ) : (
                  filteredOperatorCommissionInvoices.map(
                    (invoice) => (
                      <div
                        key={invoice.id}
                        className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-black text-slate-100">
                                {invoice.invoiceNumber}
                              </p>

                              <span
                                className={`rounded-full px-3 py-1 text-[10px] font-black ${getOperatorCommissionInvoiceStatusClass(
                                  invoice.status
                                )}`}
                              >
                                {getOperatorCommissionInvoiceStatusLabel(
                                  invoice.status
                                )}
                              </span>
                            </div>

                            <p className="mt-2 text-xs text-slate-400">
                              {invoice.periodType} ·{" "}
                              {formatDate(
                                invoice.periodStart
                              )}{" "}
                              →{" "}
                              {formatDate(invoice.periodEnd)}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Due:{" "}
                              {invoice.dueDate
                                ? formatDate(invoice.dueDate)
                                : "N/A"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Ticket records:{" "}
                              {invoice.ticketCount}
                            </p>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-3">
                            <div className="rounded-xl bg-slate-900 p-3">
                              <p className="text-[10px] font-bold uppercase text-slate-500">
                                Gross Sales
                              </p>

                              <p className="mt-1 font-black text-slate-200">
                                {formatRwf(
                                  invoice.grossSalesRwf
                                )}
                              </p>
                            </div>

                            <div className="rounded-xl bg-slate-900 p-3">
                              <p className="text-[10px] font-bold uppercase text-slate-500">
                                Commission
                              </p>

                              <p className="mt-1 font-black text-amber-300">
                                {formatRwf(
                                  invoice.commissionAmountRwf
                                )}
                              </p>
                            </div>

                            <div className="rounded-xl bg-slate-900 p-3">
                              <p className="text-[10px] font-bold uppercase text-slate-500">
                                Outstanding
                              </p>

                              <p className="mt-1 font-black text-red-300">
                                {formatRwf(
                                  invoice
                                    .outstandingAmountRwf
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button
                            onClick={() =>
                              openOperatorCommissionInvoice(invoice.id)
                            }
                          >
                            {selectedOperatorCommissionInvoice?.id === invoice.id
                              ? "Close Details"
                              : "View Invoice Details"}
                          </Button>

                          <Button
                            variant="secondary"
                            onClick={() =>
                              downloadOperatorCommissionInvoicePdf(invoice)
                            }
                            disabled={
                              downloadingOperatorInvoiceId === invoice.id
                            }
                          >
                            {downloadingOperatorInvoiceId === invoice.id
                              ? "Downloading..."
                              : "Download PDF"}
                          </Button>
                        </div>

                        {selectedOperatorCommissionInvoice
                          ?.id === invoice.id && (
                          <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-900 p-4">
                            {operatorCommissionInvoiceDetailLoading ? (
                              <p className="text-sm text-slate-400">
                                Loading invoice details...
                              </p>
                            ) : (
                              <>
                                <div className="grid gap-4 sm:grid-cols-3">
                                  <div className="rounded-xl bg-slate-950 p-3">
                                    <p className="text-xs text-slate-500">
                                      Amount Paid
                                    </p>

                                    <p className="mt-1 font-black text-emerald-300">
                                      {formatRwf(
                                        selectedOperatorCommissionInvoice
                                          .amountPaidRwf
                                      )}
                                    </p>
                                  </div>

                                  <div className="rounded-xl bg-slate-950 p-3">
                                    <p className="text-xs text-slate-500">
                                      Balance Due
                                    </p>

                                    <p className="mt-1 font-black text-red-300">
                                      {formatRwf(
                                        selectedOperatorCommissionInvoice
                                          .outstandingAmountRwf
                                      )}
                                    </p>
                                  </div>

                                  <div className="rounded-xl bg-slate-950 p-3">
                                    <p className="text-xs text-slate-500">
                                      Commission Rate
                                    </p>

                                    <p className="mt-1 font-black text-slate-200">
                                      {
                                        selectedOperatorCommissionInvoice
                                          .commissionRate
                                      }
                                      %
                                    </p>
                                  </div>
                                </div>

                                {selectedOperatorCommissionInvoice
                                  .notes && (
                                  <div className="mt-4 rounded-xl bg-slate-950 p-3">
                                    <p className="text-xs font-bold text-slate-500">
                                      Invoice Note
                                    </p>

                                    <p className="mt-1 text-sm text-slate-300">
                                      {
                                        selectedOperatorCommissionInvoice
                                          .notes
                                      }
                                    </p>
                                  </div>
                                )}

                                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-800">
                                  <table className="w-full min-w-225 border-collapse text-left">
                                    <thead className="bg-slate-950 text-xs uppercase tracking-wider text-slate-400">
                                      <tr>
                                        <th className="px-4 py-3">
                                          Booking
                                        </th>
                                        <th className="px-4 py-3">
                                          Route
                                        </th>
                                        <th className="px-4 py-3">
                                          Departure
                                        </th>
                                        <th className="px-4 py-3">
                                          Bus
                                        </th>
                                        <th className="px-4 py-3">
                                          Passengers
                                        </th>
                                        <th className="px-4 py-3">
                                          Gross
                                        </th>
                                        <th className="px-4 py-3">
                                          Commission
                                        </th>
                                        <th className="px-4 py-3">
                                          Operator Net
                                        </th>
                                      </tr>
                                    </thead>

                                    <tbody>
                                      {selectedOperatorCommissionInvoice.lines.map(
                                        (line) => (
                                          <tr
                                            key={line.id}
                                            className="border-t border-slate-800 text-sm text-slate-200"
                                          >
                                            <td className="px-4 py-4">
                                              {line.booking
                                                ?.bookingNumber ||
                                                line.booking
                                                  ?.bookingRef ||
                                                "N/A"}
                                            </td>

                                            <td className="px-4 py-4 font-bold">
                                              {line.booking
                                                ?.trip.route.origin ||
                                                "N/A"}{" "}
                                              →{" "}
                                              {line.booking
                                                ?.trip.route
                                                .destination ||
                                                "N/A"}
                                            </td>

                                            <td className="px-4 py-4 text-slate-400">
                                              {line.booking
                                                ?.trip
                                                .departureTime
                                                ? formatDate(
                                                    line.booking
                                                      .trip
                                                      .departureTime
                                                  )
                                                : "N/A"}
                                            </td>

                                            <td className="px-4 py-4">
                                              {line.booking
                                                ?.trip.bus
                                                .plateNumber ||
                                                "N/A"}
                                            </td>

                                            <td className="px-4 py-4">
                                              {line.booking
                                                ?.passengerCount ||
                                                0}
                                            </td>

                                            <td className="px-4 py-4 font-bold">
                                              {formatRwf(
                                                line.fareAmountRwf
                                              )}
                                            </td>

                                            <td className="px-4 py-4 font-bold text-amber-300">
                                              {formatRwf(
                                                line.commissionAmountRwf
                                              )}
                                            </td>

                                            <td className="px-4 py-4 font-bold text-emerald-300">
                                              {formatRwf(
                                                line.fareAmountRwf -
                                                  line.commissionAmountRwf
                                              )}
                                            </td>
                                          </tr>
                                        )
                                      )}
                                    </tbody>
                                  </table>
                                </div>

                                {selectedOperatorCommissionInvoice
                                  .payments.length > 0 && (
                                  <div className="mt-5">
                                    <h3 className="font-black text-slate-100">
                                      Recorded Payments
                                    </h3>

                                    <div className="mt-3 space-y-2">
                                      {selectedOperatorCommissionInvoice.payments.map(
                                        (payment) => (
                                          <div
                                            key={payment.id}
                                            className="rounded-xl bg-slate-950 p-3 text-sm"
                                          >
                                            <p className="font-bold text-emerald-300">
                                              {formatRwf(
                                                payment.amountRwf
                                              )}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                              {payment.method} ·{" "}
                                              {payment.reference ||
                                                "No reference"}{" "}
                                              ·{" "}
                                              {formatDate(
                                                payment.receivedAt
                                              )}
                                            </p>
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  )
                )}
              </div>
            </ListPanel>

            {/* EXISTING FISCAL COUNTERS */}
            <Panel title="Fiscal Document Summary">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Passenger Document Volume
                  </p>

                  <p className="mt-1 text-2xl font-black text-slate-200">
                    {
                      settlement.summary
                        .passengerReceiptCount
                    }{" "}
                    Receipts
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Platform Fiscal Invoices
                  </p>

                  <p className="mt-1 text-2xl font-black text-slate-200">
                    {
                      settlement.summary
                        .platformInvoiceCount
                    }{" "}
                    Items
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Total Fiscal Filings
                  </p>

                  <p className="mt-1 text-2xl font-black text-slate-200">
                    {
                      settlement.summary
                        .fiscalDocumentCount
                    }{" "}
                    Documents
                  </p>
                </div>
              </div>
            </Panel>
          </div>
        )}



        {activeTab === "FISCAL" && (
          <div className="space-y-6">
            <Panel title="Fiscal / EBM Documents">
              <p className="mb-4 text-sm font-semibold text-slate-400">
                These records are for operator/admin tracking. Passengers only see the
                EBM receipt number when it is issued.
              </p>

              <Field
                label="Search fiscal records"
                value={fiscalSearch}
                onChange={setFiscalSearch}
                placeholder="Search booking, passenger, receipt, status, route..."
              />

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left">
                  <thead>
                    <tr className="text-xs uppercase text-slate-500">
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Booking</th>
                      <th className="px-4 py-3">Route / Passenger</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Receipt</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Raw</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredFiscalDocuments.map((document) => (
                      <tr
                        key={document.id}
                        className="border-t border-slate-800 text-sm text-slate-200"
                      >
                        <td className="px-4 py-4 text-slate-400">
                          {formatDate(document.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-black text-slate-100">
                            {document.booking?.bookingNumber ||
                              document.booking?.bookingRef ||
                              "N/A"}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            {document.booking?.status || "N/A"}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-bold text-slate-100">
                            {document.booking?.trip?.route?.origin || "N/A"} →{" "}
                            {document.booking?.trip?.route?.destination || "N/A"}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            {document.booking?.passengerName || document.buyerName || "N/A"} ·{" "}
                            {document.booking?.phoneNumber || document.buyerPhone || "N/A"}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200">
                            {document.documentType}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              document.status === "SUBMITTED"
                                ? "bg-emerald-900 text-emerald-100"
                                : document.status === "FAILED"
                                  ? "bg-red-900 text-red-100"
                                  : document.status === "PENDING"
                                    ? "bg-amber-900 text-amber-100"
                                    : "bg-slate-800 text-slate-200"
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
                              className="mt-2 rounded-xl bg-slate-800 px-3 py-2 text-xs font-black text-slate-400"
                              title="Retry will be connected after EBM provider integration"
                            >
                              Retry later
                            </button>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-semibold text-slate-100">
                            {document.officialReceiptNumber ||
                              document.mockInvoiceNumber ||
                              "Not issued yet"}
                          </div>

                          {document.externalFiscalRef && (
                            <div className="mt-1 text-xs text-slate-500">
                              External ref: {document.externalFiscalRef}
                            </div>
                          )}

                          {document.verificationCode && (
                            <div className="mt-1 text-xs text-slate-500">
                              Verify: {document.verificationCode}
                            </div>
                          )}

                          {document.issuedAt && (
                            <div className="mt-1 text-xs text-emerald-400">
                              Issued: {formatDate(document.issuedAt)}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-black text-slate-100">
                            {formatRwf(document.grossAmountRwf)}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            VAT: {formatRwf(document.vatAmountRwf)} · {document.taxCategory}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <details className="max-w-lg">
                            <summary className="cursor-pointer text-xs font-black text-blue-300">
                              View raw
                            </summary>

                            <pre className="mt-2 max-h-80 overflow-auto rounded-xl bg-black/40 p-3 text-[11px] text-slate-300">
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
                          colSpan={8}
                          className="px-4 py-10 text-center text-slate-400"
                        >
                          No fiscal documents found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        )}























        {activeTab === "ACCOUNT" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Security & Passwords">
              <Field
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
              />

              <Field
                label="New Secure Password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
              />

              <Field
                label="Confirm New Secure Password"
                type="password"
                value={confirmNewPassword}
                onChange={setConfirmNewPassword}
                error={
                  confirmNewPassword.length > 0 && newPassword !== confirmNewPassword
                    ? "Passwords do not match"
                    : ""
                }
              />


              <div className="mt-4">
                <Button onClick={changePassword} disabled={changingPassword}>
                  Update Password
                </Button>
              </div>
            </Panel>


            <Panel title="Payment Receiving Account">
              <p className="mb-4 text-sm font-semibold text-slate-400">
                Choose where passenger payments should be received. Only operator admins can set or change this account.
              </p>

              {currentSetPaymentAccount && (
                <div className="mb-5 rounded-2xl border border-emerald-800 bg-emerald-950/40 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
                    Current Receiving Account
                  </p>

                  <p className="mt-2 text-lg font-black text-white">
                    {getPaymentAccountName(currentSetPaymentAccount)}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-emerald-200">
                    {currentSetPaymentAccount.provider} ·{" "}
                    {getPaymentAccountIdentifier(currentSetPaymentAccount)}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <h3 className="font-black text-slate-100">
                  Set Receiving Account
                </h3>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <SelectField
                    label="Receiving Method"
                    value={paymentAccountForm.receivingMethod}
                    onChange={(value: string) =>
                      setPaymentAccountForm({
                        receivingMethod: value as ReceivingMethod,
                        accountName: "",
                        phoneNumber: "",
                        merchantCode: "",
                        bankName: "",
                        bankAccountNo: "",
                        subMerchantId: "",
                        manualReference: ""
                      })
                    }
                    options={RECEIVING_METHOD_OPTIONS.map((option) => ({
                      label: option.label,
                      value: option.value
                    }))}
                  />

                  <Field
                    label="Registered Account Name"
                    value={paymentAccountForm.accountName}
                    onChange={(value: string) =>
                      setPaymentAccountForm({
                        ...paymentAccountForm,
                        accountName: value
                      })
                    }
                    placeholder="Example: Volcano Express Ltd"
                  />

                  {getReceivingMethodConfig(paymentAccountForm.receivingMethod)
                    .accountType === "MOMO_PHONE" && (
                    <Field
                      label="Receiving Phone Number"
                      value={paymentAccountForm.phoneNumber}
                      onChange={(value: string) =>
                        setPaymentAccountForm({
                          ...paymentAccountForm,
                          phoneNumber: value.replace(/\D/g, "").slice(0, 10)
                        })
                      }
                      placeholder="0788111001"
                    />
                  )}

                  {getReceivingMethodConfig(paymentAccountForm.receivingMethod)
                    .accountType === "MOMO_MERCHANT_CODE" && (
                    <Field
                      label="Merchant Code"
                      value={paymentAccountForm.merchantCode}
                      onChange={(value: string) =>
                        setPaymentAccountForm({
                          ...paymentAccountForm,
                          merchantCode: value
                        })
                      }
                      placeholder="Merchant code"
                    />
                  )}

                  {getReceivingMethodConfig(paymentAccountForm.receivingMethod)
                    .accountType === "BANK_ACCOUNT" && (
                    <>
                      <Field
                        label="Bank Name"
                        value={paymentAccountForm.bankName}
                        onChange={(value: string) =>
                          setPaymentAccountForm({
                            ...paymentAccountForm,
                            bankName: value
                          })
                        }
                        placeholder="Bank of Kigali"
                      />

                      <Field
                        label="Bank Account Number"
                        value={paymentAccountForm.bankAccountNo}
                        onChange={(value: string) =>
                          setPaymentAccountForm({
                            ...paymentAccountForm,
                            bankAccountNo: value
                          })
                        }
                        placeholder="Account number"
                      />
                    </>
                  )}

                  {getReceivingMethodConfig(paymentAccountForm.receivingMethod)
                    .accountType === "PROVIDER_SUB_MERCHANT" && (
                    <Field
                      label="Provider Sub-Merchant ID"
                      value={paymentAccountForm.subMerchantId}
                      onChange={(value: string) =>
                        setPaymentAccountForm({
                          ...paymentAccountForm,
                          subMerchantId: value
                        })
                      }
                      placeholder="Provider sub-merchant ID"
                    />
                  )}

                  {getReceivingMethodConfig(paymentAccountForm.receivingMethod)
                    .accountType === "MANUAL_REFERENCE" && (
                    <Field
                      label="Manual Receiving Reference"
                      value={paymentAccountForm.manualReference}
                      onChange={(value: string) =>
                        setPaymentAccountForm({
                          ...paymentAccountForm,
                          manualReference: value
                        })
                      }
                      placeholder="Manual receiving reference"
                    />
                  )}
                </div>

                <div className="mt-5">
                  <Button
                    onClick={saveAndSetPaymentAccount}
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Confirm & Set Receiving Account"}
                  </Button>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-black text-slate-100">
                  Saved Accounts
                </h3>

                {paymentAccounts.length === 0 ? (
                  <p className="mt-3 text-sm font-semibold text-slate-400">
                    No receiving account saved yet.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {paymentAccounts.map((account) => (
                      <div
                        key={account.id}
                        className={`rounded-2xl border p-4 ${
                          account.isDefault
                            ? "border-emerald-800 bg-emerald-950/30"
                            : "border-slate-800 bg-slate-950"
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-black text-slate-100">
                              {getPaymentAccountName(account)}
                            </p>

                            <p className="mt-1 text-xs font-bold text-slate-400">
                              {account.provider} · {account.accountType}
                            </p>

                            <p className="mt-2 text-sm font-semibold text-slate-300">
                              {getPaymentAccountIdentifier(account)}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <span
                                className={`rounded-full px-3 py-1 text-[10px] font-black ${
                                  account.isActive
                                    ? "bg-blue-900 text-blue-100"
                                    : "bg-red-900 text-red-100"
                                }`}
                              >
                                {account.isActive ? "ACTIVE" : "DISABLED"}
                              </span>

                              {account.isDefault && (
                                <span className="rounded-full bg-emerald-900 px-3 py-1 text-[10px] font-black text-emerald-100">
                                  CURRENT
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {!account.isDefault && account.isActive && (
                              <Button
                                variant="secondary"
                                onClick={() => setDefaultPaymentAccount(account)}
                                disabled={loading}
                              >
                                Use This Account
                              </Button>
                            )}

                            <Button
                              variant="danger"
                              onClick={() => deactivatePaymentAccount(account.id)}
                              disabled={loading}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Panel>






          </div>
        )}
      </section>
    </main>
  );
}