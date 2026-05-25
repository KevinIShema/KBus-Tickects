// "use client";

// import { useEffect, useState } from "react";

// const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

// type AuthUser = {
//   id: string;
//   fullName?: string | null;
//   email?: string | null;
//   phoneNumber: string;
//   role: string;
//   operatorId?: string | null;
// };

// type Operator = {
//   id: string;
//   legalName: string;
//   tradingName: string;
//   tin: string;
//   ruraLicenseNo?: string | null;
//   phoneNumber?: string | null;
//   email?: string | null;
//   status: string;
//   commissionRate?: string | null;
//   createdAt: string;
// };

// type AdminSettlementOverview = {
//   summary: {
//     operatorCount: number;
//     fiscalDocumentCount: number;
//     passengerReceiptCount: number;
//     platformInvoiceCount: number;
//     totalGrossTicketSalesRwf: number;
//     totalPlatformCommissionRwf: number;
//     totalOperatorPayoutRwf: number;
//   };
//   byOperator: Array<{
//     operator: {
//       id: string;
//       legalName: string;
//       tradingName: string;
//       tin: string;
//       status: string;
//     };
//     grossTicketSalesRwf: number;
//     platformCommissionRwf: number;
//     operatorPayoutRwf: number;
//     passengerReceiptCount: number;
//     platformInvoiceCount: number;
//     fiscalDocumentCount: number;
//   }>;
//   recentDocuments: Array<{
//     id: string;
//     operatorId: string | null;
//     operatorName: string;
//     bookingRef: string;
//     passengerName: string;
//     documentType: string;
//     status: string;
//     sellerName: string;
//     sellerTin: string;
//     buyerName?: string | null;
//     buyerTin?: string | null;
//     grossAmountRwf: number;
//     vatAmountRwf: number;
//     taxCategory: string;
//     mockInvoiceNumber: string;
//     verificationCode: string;
//     createdAt: string;
//   }>;
// };

// type AdminTab =
//   | "OVERVIEW"
//   | "OPERATORS"
//   | "STAFF"
//   | "NOTIFICATIONS"
//   | "AUDIT";

// type AuditLog = {
//   id: string;
//   actorUserId?: string | null;
//   action: string;
//   entityType: string;
//   entityId?: string | null;
//   metadata?: unknown;
//   createdAt: string;
// };


// type NotificationLog = {
//   id: string;
//   channel: string;
//   provider: string;
//   recipient: string;
//   subject?: string | null;
//   message: string;
//   status: string;
//   entityType?: string | null;
//   entityId?: string | null;
//   metadata?: unknown;
//   createdAt: string;
// };

// type AdminUser = {
//   id: string;
//   fullName?: string | null;
//   phoneNumber: string;
//   email?: string | null;
//   role: string;
//   operatorId?: string | null;
//   isActive: boolean;
//   createdAt: string;
//   operator?: {
//     id: string;
//     tradingName: string;
//     legalName: string;
//   } | null;
// };

// function formatRwf(amount: number) {
//   return `${amount.toLocaleString()} RWF`;
// }

// function formatDate(value: string) {
//   return new Date(value).toLocaleString();
// }

// export default function AdminPage() {
//   const [email, setEmail] = useState("admin@example.test");
//   const [password, setPassword] = useState("password123");

//   const [token, setToken] = useState("");
//   const [user, setUser] = useState<AuthUser | null>(null);
//   const [data, setData] = useState<AdminSettlementOverview | null>(null);

//   const [operators, setOperators] = useState<Operator[]>([]);
//   const [creatingOperator, setCreatingOperator] = useState(false);

//   const [loggingIn, setLoggingIn] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
//   const [notifications, setNotifications] = useState<NotificationLog[]>([]);

//   const [operatorForm, setOperatorForm] = useState({
//     legalName: "Akagera Mobility Ltd",
//     tradingName: "Akagera Mobility",
//     tin: "100000001",
//     ruraLicenseNo: "TEST-RURA-1001",
//     phoneNumber: "0788001001",
//     email: "operator1001@example.test"
//   });

//   const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
//   const [creatingUser, setCreatingUser] = useState(false);
//   const [activeTab, setActiveTab] = useState<AdminTab>("OVERVIEW");

//   const [userForm, setUserForm] = useState({
//     fullName: "Test Driver",
//     phoneNumber: "0788555001",
//     email: "driver001@example.test",
//     password: "password123",
//     role: "DRIVER",
//     operatorId: ""
//   });

//   useEffect(() => {
//     const savedToken = localStorage.getItem("kbus_admin_token");
//     const savedUser = localStorage.getItem("kbus_admin_user");

//     if (savedToken) {
//       setToken(savedToken);
//     }

//     if (savedUser) {
//       setUser(JSON.parse(savedUser));
//     }
//   }, []);

//   useEffect(() => {
//     if (token) {
//       loadOverview(token);
//     }
//   }, [token]);

//   async function requestJson<T>(
//     path: string,
//     init?: RequestInit,
//     accessToken = token
//   ): Promise<T> {
//     const response = await fetch(`${API_BASE_URL}${path}`, {
//       ...init,
//       headers: {
//         "Content-Type": "application/json",
//         ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
//         ...(init?.headers || {})
//       }
//     });

//     const result = await response.json();

//     if (!response.ok) {
//       throw new Error(JSON.stringify(result));
//     }

//     return result as T;
//   }

//   async function login() {
//     setLoggingIn(true);
//     setError("");

//     try {
//       const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({
//           email,
//           password
//         })
//       });

//       const result = await response.json();

//       if (!response.ok) {
//         setError(JSON.stringify(result));
//         return;
//       }

//       if (result.user.role !== "PLATFORM_ADMIN") {
//         setError("This account is not allowed to access the admin panel.");
//         return;
//       }

//       localStorage.setItem("kbus_admin_token", result.accessToken);
//       localStorage.setItem("kbus_admin_user", JSON.stringify(result.user));

//       setToken(result.accessToken);
//       setUser(result.user);
//     } catch {
//       setError("Could not connect to API. Make sure pnpm dev:api is running.");
//     } finally {
//       setLoggingIn(false);
//     }
//   }

//   function logout() {
//     localStorage.removeItem("kbus_admin_token");
//     localStorage.removeItem("kbus_admin_user");
//     setToken("");
//     setUser(null);
//     setData(null);
//     setOperators([]);
//     setError("");
//   }

//   async function loadOverview(accessToken = token) {
//     if (!accessToken) return;

//     setLoading(true);
//     setError("");

//     try {
//       const result = await requestJson<AdminSettlementOverview>(
//         "/api/admin/settlements/overview",
//         undefined,
//         accessToken
//       );

//       setData(result);
//       await loadOperators(accessToken);
//       await loadAuditLogs(accessToken);
//       await loadAdminUsers(accessToken);
//       await loadOperators(accessToken);
//       await loadNotifications(accessToken);

//     } catch (err) {
//       const message =
//         err instanceof Error ? err.message : "Could not load admin overview.";

//       if (message.includes("401") || message.includes("403")) {
//         logout();
//         setError("Session expired or not authorized. Please login again.");
//         return;
//       }

//       setError(message);
//     } finally {
//       setLoading(false);
//     }
//   }
  
//   async function loadAuditLogs(accessToken = token) {
//     if (!accessToken) return;

//     try {
//       const result = await requestJson<AuditLog[]>(
//         "/api/audit-logs",
//         undefined,
//         accessToken
//       );

//       setAuditLogs(result);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not load audit logs.");
//     }
//   }

//   async function loadAdminUsers(accessToken = token) {
//     if (!accessToken) return;

//     try {
//       const result = await requestJson<AdminUser[]>(
//         "/api/admin/users",
//         undefined,
//         accessToken
//       );

//       setAdminUsers(result);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not load users.");
//     }
//   }


//   async function loadNotifications(accessToken = token) {
//     if (!accessToken) {
//       console.log("No admin token, skipping notifications fetch");
//       return;
//     }

//     try {
//       console.log("Loading notifications...");

//       const result = await requestJson<NotificationLog[]>(
//         "/api/admin/notifications",
//         undefined,
//         accessToken
//       );

//       console.log("Notifications loaded:", result);

//       setNotifications(result);
//     } catch (err) {
//       console.error("Notification load failed:", err);
//       setError(
//         err instanceof Error ? err.message : "Could not load notifications."
//       );
//     }
//   }

//   async function createAdminUser() {
//     if (!token) return;

//     setCreatingUser(true);
//     setError("");

//     try {
//       await requestJson("/api/admin/users", {
//         method: "POST",
//         body: JSON.stringify({
//           fullName: userForm.fullName,
//           phoneNumber: userForm.phoneNumber,
//           email: userForm.email,
//           password: userForm.password,
//           role: userForm.role,
//           operatorId:
//             userForm.role === "PLATFORM_ADMIN" ? undefined : userForm.operatorId
//         })
//       });

//       await loadAdminUsers();
//       await loadAuditLogs();
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not create user.");
//     } finally {
//       setCreatingUser(false);
//     }
//   }

//   async function updateAdminUserStatus(userId: string, isActive: boolean) {
//     if (!token) return;

//     setError("");

//     try {
//       await requestJson(`/api/admin/users/${userId}/status`, {
//         method: "PATCH",
//         body: JSON.stringify({
//           isActive
//         })
//       });

//       await loadAdminUsers();
//       await loadAuditLogs();
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not update user status.");
//     }
//   }
//   async function loadOperators(accessToken = token) {
//     if (!accessToken) return;

//     try {
//       const result = await requestJson<Operator[]>(
//         "/api/operators",
//         undefined,
//         accessToken
//       );
//       setOperators(result);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not load operators.");
//     }
//   }

//   async function createOperator() {
//     if (!token) return;

//     setCreatingOperator(true);
//     setError("");

//     try {
//       await requestJson("/api/operators", {
//         method: "POST",
//         body: JSON.stringify({
//           legalName: operatorForm.legalName,
//           tradingName: operatorForm.tradingName,
//           tin: operatorForm.tin,
//           ruraLicenseNo: operatorForm.ruraLicenseNo,
//           phoneNumber: operatorForm.phoneNumber,
//           email: operatorForm.email
//         })
//       });

//       await loadOperators();
//       await loadOverview();
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not create operator.");
//     } finally {
//       setCreatingOperator(false);
//     }
//   }

//   async function updateOperatorStatus(operatorId: string, status: string) {
//     if (!token) return;

//     setError("");

//     try {
//       await requestJson(`/api/operators/${operatorId}/status`, {
//         method: "PATCH",
//         body: JSON.stringify({
//           status
//         })
//       });

//       await loadOperators();
//       await loadOverview();
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Could not update operator status."
//       );
//     }
//   }

//   if (!token || !user) {
//     return (
//       <main className="min-h-screen bg-zinc-950 text-zinc-100">
//         <section className="mx-auto flex min-h-screen max-w-md items-center px-6 py-8">
//           <div className="w-full rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
//             <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
//               K-BUS Admin
//             </p>

//             <h1 className="mt-3 text-3xl font-black">Platform Login</h1>

//             <p className="mt-2 text-sm text-zinc-400">
//               Login with your admin email address and password.
//             </p>

//             {error && (
//               <div className="mt-5 rounded-2xl border border-red-800 bg-red-950 p-4 text-sm text-red-100">
//                 {error}
//               </div>
//             )}

//             <label className="mt-6 block">
//               <span className="text-sm font-bold text-zinc-300">
//                 Email Address
//               </span>
//               <input
//                 value={email}
//                 onChange={(event) => setEmail(event.target.value)}
//                 type="email"
//                 className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
//               />
//             </label>

//             <label className="mt-4 block">
//               <span className="text-sm font-bold text-zinc-300">Password</span>
//               <input
//                 value={password}
//                 onChange={(event) => setPassword(event.target.value)}
//                 type="password"
//                 className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
//               />
//             </label>

//             <button
//               onClick={login}
//               disabled={loggingIn}
//               className="mt-6 w-full rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white shadow-lg shadow-emerald-900/30 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {loggingIn ? "Logging in..." : "Login"}
//             </button>

//             <p className="mt-4 text-center text-xs text-zinc-500">
//               Test admin: admin@example.test / password123
//             </p>
//           </div>
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-zinc-950 text-zinc-100">
//       <section className="mx-auto max-w-7xl px-6 py-8">
//         <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
//           <div>
//             <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
//               K-BUS Admin Panel
//             </p>

//             <h1 className="mt-2 text-4xl font-black tracking-tight">
//               Platform Settlement Overview
//             </h1>

//             <p className="mt-2 max-w-3xl text-zinc-300">
//               Logged in as {user.fullName || user.email} · {user.role}
//             </p>
//           </div>

//           <div className="flex gap-3">
//             <button
//               onClick={() => loadOverview()}
//               className="rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-500"
//             >
//               Refresh
//             </button>

//             <button
//               onClick={logout}
//               className="rounded-2xl bg-zinc-800 px-5 py-3 font-bold text-white hover:bg-zinc-700"
//             >
//               Logout
//             </button>
//           </div>
//         </div>

//         {error && (
//           <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 p-4 text-red-100">
//             {error}
//           </div>
//         )}

//         {loading && (
//           <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-300">
//             Loading platform settlement overview...
//           </div>
//         )}

//           <div className="mb-8 flex flex-wrap gap-3">
//           <TabButton
//             label="Overview"
//             active={activeTab === "OVERVIEW"}
//             onClick={() => setActiveTab("OVERVIEW")}
//           />

//           <TabButton
//             label="Operators"
//             active={activeTab === "OPERATORS"}
//             onClick={() => setActiveTab("OPERATORS")}
//           />

//           <TabButton
//             label="Staff Users"
//             active={activeTab === "STAFF"}
//             onClick={() => setActiveTab("STAFF")}
//           />

//           <TabButton
//             label="Notifications"
//             active={activeTab === "NOTIFICATIONS"}
//             onClick={() => setActiveTab("NOTIFICATIONS")}
//           />

//           <TabButton
//             label="Audit Logs"
//             active={activeTab === "AUDIT"}
//             onClick={() => setActiveTab("AUDIT")}
//           />
//         </div>

//         {data && (
//           <>
//             <div className="grid gap-5 md:grid-cols-4">
//               <MetricCard
//                 label="Gross Ticket Sales"
//                 value={formatRwf(data.summary.totalGrossTicketSalesRwf)}
//                 description="Total fares paid by passengers"
//               />
//               <MetricCard
//                 label="Platform Commission"
//                 value={formatRwf(data.summary.totalPlatformCommissionRwf)}
//                 description="K-BUS platform revenue"
//               />
//               <MetricCard
//                 label="Operator Payouts"
//                 value={formatRwf(data.summary.totalOperatorPayoutRwf)}
//                 description="Amount payable to bus operators"
//               />
//               <MetricCard
//                 label="Operators"
//                 value={String(data.summary.operatorCount)}
//                 description="Registered bus operators"
//               />
//             </div>

//             <div className="mt-5 grid gap-5 md:grid-cols-3">
//               <MetricCard
//                 label="Passenger Receipts"
//                 value={String(data.summary.passengerReceiptCount)}
//                 description="Operator EBM-style receipts issued"
//               />
//               <MetricCard
//                 label="Platform Invoices"
//                 value={String(data.summary.platformInvoiceCount)}
//                 description="K-BUS commission invoices to operators"
//               />
//               <MetricCard
//                 label="Fiscal Documents"
//                 value={String(data.summary.fiscalDocumentCount)}
//                 description="All fiscal records generated"
//               />
//             </div>

//             <div className="mt-8 grid gap-6 lg:grid-cols-2">
//               <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
//                 <h2 className="text-2xl font-black">Create Operator</h2>
//                 <p className="mt-1 text-sm text-zinc-400">
//                   Platform admin only. Use test operator details during development.
//                 </p>

//                 <Field
//                   label="Legal Name"
//                   value={operatorForm.legalName}
//                   onChange={(value) =>
//                     setOperatorForm({ ...operatorForm, legalName: value })
//                   }
//                 />

//                 <Field
//                   label="Trading Name"
//                   value={operatorForm.tradingName}
//                   onChange={(value) =>
//                     setOperatorForm({ ...operatorForm, tradingName: value })
//                   }
//                 />

//                 <Field
//                   label="TIN"
//                   value={operatorForm.tin}
//                   onChange={(value) =>
//                     setOperatorForm({ ...operatorForm, tin: value })
//                   }
//                 />

//                 <Field
//                   label="RURA License No."
//                   value={operatorForm.ruraLicenseNo}
//                   onChange={(value) =>
//                     setOperatorForm({ ...operatorForm, ruraLicenseNo: value })
//                   }
//                 />

//                 <Field
//                   label="Phone Number"
//                   value={operatorForm.phoneNumber}
//                   onChange={(value) =>
//                     setOperatorForm({ ...operatorForm, phoneNumber: value })
//                   }
//                 />

//                 <Field
//                   label="Email"
//                   value={operatorForm.email}
//                   onChange={(value) =>
//                     setOperatorForm({ ...operatorForm, email: value })
//                   }
//                 />

//                 <button
//                   onClick={createOperator}
//                   disabled={creatingOperator}
//                   className="mt-5 w-full rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   {creatingOperator ? "Creating..." : "Create Operator"}
//                 </button>
//               </div>

//               <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
//                 <h2 className="text-2xl font-black">Operators</h2>
//                 <p className="mt-1 text-sm text-zinc-400">
//                   Registered operators visible only to platform admin.
//                 </p>

//                 <div className="mt-5 space-y-3">
//                   {operators.map((operator) => (
//                     <div
//                       key={operator.id}
//                       className="rounded-2xl bg-zinc-950 p-4"
//                     >
//                       <div className="flex items-start justify-between gap-3">
//                         <div>
//                           <p className="font-black">{operator.tradingName}</p>
//                           <p className="mt-1 text-sm text-zinc-400">
//                             {operator.legalName}
//                           </p>
//                           <p className="mt-1 text-xs text-zinc-500">
//                             TIN: {operator.tin}
//                           </p>
//                           <p className="mt-1 text-xs text-zinc-500">
//                             License: {operator.ruraLicenseNo || "N/A"}
//                           </p>
//                           <p className="mt-1 text-xs text-zinc-500">
//                             Email: {operator.email || "N/A"}
//                           </p>
//                         </div>

//                         <div className="flex flex-col items-end gap-2">
//                           <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
//                             {operator.status}
//                           </span>

//                           <div className="flex flex-wrap justify-end gap-2">
//                             <button
//                               onClick={() => updateOperatorStatus(operator.id, "APPROVED")}
//                               className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600"
//                             >
//                               Approve
//                             </button>

//                             <button
//                               onClick={() => updateOperatorStatus(operator.id, "SUSPENDED")}
//                               className="rounded-xl bg-amber-700 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600"
//                             >
//                               Suspend
//                             </button>

//                             <button
//                               onClick={() => updateOperatorStatus(operator.id, "REJECTED")}
//                               className="rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
//                             >
//                               Reject
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   ))}

//                   {operators.length === 0 && (
//                     <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
//                       No operators found.
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>
//             <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
//               <div className="mt-8 grid gap-6 lg:grid-cols-2">
//                 <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
//                   <h2 className="text-2xl font-black">Create Staff User</h2>
//                   <p className="mt-1 text-sm text-zinc-400">
//                     Create platform admins, operator admins, and drivers.
//                   </p>

//                   <Field
//                     label="Full Name"
//                     value={userForm.fullName}
//                     onChange={(value) => setUserForm({ ...userForm, fullName: value })}
//                   />

//                   <Field
//                     label="Phone Number"
//                     value={userForm.phoneNumber}
//                     onChange={(value) => setUserForm({ ...userForm, phoneNumber: value })}
//                   />

//                   <Field
//                     label="Email"
//                     value={userForm.email}
//                     onChange={(value) => setUserForm({ ...userForm, email: value })}
//                   />

//                   <Field
//                     label="Temporary Password"
//                     value={userForm.password}
//                     onChange={(value) => setUserForm({ ...userForm, password: value })}
//                   />

//                   <label className="mt-3 block">
//                     <span className="text-sm font-bold text-zinc-300">Role</span>
//                     <select
//                       value={userForm.role}
//                       onChange={(event) =>
//                         setUserForm({ ...userForm, role: event.target.value })
//                       }
//                       className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
//                     >
//                       <option value="DRIVER">DRIVER</option>
//                       <option value="OPERATOR_ADMIN">OPERATOR_ADMIN</option>
//                       <option value="PLATFORM_ADMIN">PLATFORM_ADMIN</option>
//                     </select>
//                   </label>

//                   {userForm.role !== "PLATFORM_ADMIN" && (
//                     <label className="mt-3 block">
//                       <span className="text-sm font-bold text-zinc-300">Operator</span>
//                       <select
//                         value={userForm.operatorId}
//                         onChange={(event) =>
//                           setUserForm({ ...userForm, operatorId: event.target.value })
//                         }
//                         className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
//                       >
//                         <option value="">Select operator</option>
//                         {operators.map((operator) => (
//                           <option key={operator.id} value={operator.id}>
//                             {operator.tradingName} · {operator.status}
//                           </option>
//                         ))}
//                       </select>
//                     </label>
//                   )}

//                   <button
//                     onClick={createAdminUser}
//                     disabled={creatingUser}
//                     className="mt-5 w-full rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
//                   >
//                     {creatingUser ? "Creating..." : "Create User"}
//                   </button>
//                 </div>

//                 <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
//                   <h2 className="text-2xl font-black">Staff Users</h2>
//                   <p className="mt-1 text-sm text-zinc-400">
//                     Admin, operator, and driver accounts.
//                   </p>

//                   <div className="mt-5 space-y-3">
//                     {adminUsers.map((staffUser) => (
//                       <div key={staffUser.id} className="rounded-2xl bg-zinc-950 p-4">
//                         <div className="flex items-start justify-between gap-3">
//                           <div>
//                             <p className="font-black">
//                               {staffUser.fullName || staffUser.email}
//                             </p>
//                             <p className="mt-1 text-sm text-zinc-400">
//                               {staffUser.email || "No email"}
//                             </p>
//                             <p className="mt-1 text-xs text-zinc-500">
//                               Phone: {staffUser.phoneNumber}
//                             </p>
//                             <p className="mt-1 text-xs text-zinc-500">
//                               Operator: {staffUser.operator?.tradingName || "N/A"}
//                             </p>
//                           </div>

//                           <div className="flex flex-col items-end gap-2">
//                             <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
//                               {staffUser.role}
//                             </span>
//                             <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
//                               {staffUser.isActive ? "ACTIVE" : "DISABLED"}
//                             </span>
//                             <button
//                               onClick={() => updateAdminUserStatus(staffUser.id, !staffUser.isActive)}
//                               className="rounded-xl bg-zinc-700 px-3 py-2 text-xs font-bold text-white hover:bg-zinc-600"
//                             >
//                               {staffUser.isActive ? "Disable" : "Enable"}
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}

//                     {adminUsers.length === 0 && (
//                       <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
//                         No staff users found.
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               </div>
//               <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
//                 <div className="border-b border-zinc-800 p-5">
//                   <h2 className="text-2xl font-black">Notification Logs</h2>
//                   <p className="mt-1 text-sm text-zinc-400">
//                     Mocked SMS ticket delivery records. Later this will connect to a real SMS provider.
//                   </p>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <table className="w-full min-w-[1000px] border-collapse text-left">
//                     <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
//                       <tr>
//                         <th className="px-4 py-3">Date</th>
//                         <th className="px-4 py-3">Channel</th>
//                         <th className="px-4 py-3">Provider</th>
//                         <th className="px-4 py-3">Recipient</th>
//                         <th className="px-4 py-3">Status</th>
//                         <th className="px-4 py-3">Message</th>
//                         <th className="px-4 py-3">Entity</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {notifications.map((notification) => (
//                         <tr
//                           key={notification.id}
//                           className="border-t border-zinc-800 text-sm text-zinc-200"
//                         >
//                           <td className="px-4 py-4 text-zinc-400">
//                             {formatDate(notification.createdAt)}
//                           </td>

//                           <td className="px-4 py-4">
//                             <span className="rounded-full bg-blue-900 px-3 py-1 text-xs font-bold text-blue-100">
//                               {notification.channel}
//                             </span>
//                           </td>

//                           <td className="px-4 py-4">{notification.provider}</td>

//                           <td className="px-4 py-4 font-semibold">
//                             {notification.recipient}
//                           </td>

//                           <td className="px-4 py-4">
//                             <span className="rounded-full bg-emerald-900 px-3 py-1 text-xs font-bold text-emerald-100">
//                               {notification.status}
//                             </span>
//                           </td>

//                           <td className="px-4 py-4">
//                             <pre className="max-w-md whitespace-pre-wrap rounded-xl bg-zinc-950 p-3 text-xs text-zinc-300">
//                               {notification.message}
//                             </pre>
//                           </td>

//                           <td className="px-4 py-4 text-xs text-zinc-500">
//                             <div>{notification.entityType || "N/A"}</div>
//                             <div>{notification.entityId || ""}</div>
//                           </td>
//                         </tr>
//                       ))}

//                       {notifications.length === 0 && (
//                         <tr>
//                           <td
//                             colSpan={7}
//                             className="px-4 py-10 text-center text-zinc-400"
//                           >
//                             No notification logs yet. Create a passenger booking to generate a mock SMS record.
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//               <div className="border-b border-zinc-800 p-5">
//                 <h2 className="text-2xl font-black">Audit Logs</h2>
//                 <p className="mt-1 text-sm text-zinc-400">
//                   Recent critical system actions including approvals, trip creation, ticket scans and boarding.
//                 </p>
//               </div>

//               <div className="overflow-x-auto">
//                 <table className="w-full min-w-[1000px] border-collapse text-left">
//                   <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
//                     <tr>
//                       <th className="px-4 py-3">Date</th>
//                       <th className="px-4 py-3">Action</th>
//                       <th className="px-4 py-3">Entity</th>
//                       <th className="px-4 py-3">Entity ID</th>
//                       <th className="px-4 py-3">Actor</th>
//                       <th className="px-4 py-3">Metadata</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {auditLogs.map((log) => (
//                       <tr
//                         key={log.id}
//                         className="border-t border-zinc-800 text-sm text-zinc-200"
//                       >
//                         <td className="px-4 py-4 text-zinc-400">
//                           {formatDate(log.createdAt)}
//                         </td>
//                         <td className="px-4 py-4">
//                           <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
//                             {log.action}
//                           </span>
//                         </td>
//                         <td className="px-4 py-4 font-semibold">{log.entityType}</td>
//                         <td className="px-4 py-4 text-xs text-zinc-500">
//                           {log.entityId || "N/A"}
//                         </td>
//                         <td className="px-4 py-4 text-xs text-zinc-500">
//                           {log.actorUserId || "System"}
//                         </td>
//                         <td className="px-4 py-4">
//                           <pre className="max-w-md overflow-x-auto rounded-xl bg-zinc-950 p-3 text-xs text-zinc-300">
//                             {JSON.stringify(log.metadata || {}, null, 2)}
//                           </pre>
//                         </td>
//                       </tr>
//                     ))}

//                     {auditLogs.length === 0 && (
//                       <tr>
//                         <td
//                           colSpan={6}
//                           className="px-4 py-10 text-center text-zinc-400"
//                         >
//                           No audit logs yet. Perform actions like approving operators or creating trips.
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//             <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
//               <h2 className="text-2xl font-black">Operator Summary</h2>

//               <div className="mt-5 overflow-x-auto">
//                 <table className="w-full min-w-[950px] border-collapse text-left">
//                   <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
//                     <tr>
//                       <th className="px-4 py-3">Operator</th>
//                       <th className="px-4 py-3">TIN</th>
//                       <th className="px-4 py-3">Status</th>
//                       <th className="px-4 py-3">Gross Sales</th>
//                       <th className="px-4 py-3">Commission</th>
//                       <th className="px-4 py-3">Payout</th>
//                       <th className="px-4 py-3">Receipts</th>
//                       <th className="px-4 py-3">Invoices</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {data.byOperator.map((item) => (
//                       <tr
//                         key={item.operator.id}
//                         className="border-t border-zinc-800 text-sm text-zinc-200"
//                       >
//                         <td className="px-4 py-4">
//                           <div className="font-bold">
//                             {item.operator.tradingName}
//                           </div>
//                           <div className="text-xs text-zinc-500">
//                             {item.operator.legalName}
//                           </div>
//                         </td>
//                         <td className="px-4 py-4">{item.operator.tin}</td>
//                         <td className="px-4 py-4">{item.operator.status}</td>
//                         <td className="px-4 py-4 font-bold">
//                           {formatRwf(item.grossTicketSalesRwf)}
//                         </td>
//                         <td className="px-4 py-4 font-bold text-emerald-300">
//                           {formatRwf(item.platformCommissionRwf)}
//                         </td>
//                         <td className="px-4 py-4 font-bold">
//                           {formatRwf(item.operatorPayoutRwf)}
//                         </td>
//                         <td className="px-4 py-4">
//                           {item.passengerReceiptCount}
//                         </td>
//                         <td className="px-4 py-4">
//                           {item.platformInvoiceCount}
//                         </td>
//                       </tr>
//                     ))}

//                     {data.byOperator.length === 0 && (
//                       <tr>
//                         <td
//                           colSpan={8}
//                           className="px-4 py-10 text-center text-zinc-400"
//                         >
//                           No operators found.
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>

//             <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
//               <div className="border-b border-zinc-800 p-5">
//                 <h2 className="text-2xl font-black">Recent Fiscal Documents</h2>
//                 <p className="mt-1 text-sm text-zinc-400">
//                   Includes operator passenger receipts and K-BUS platform commission invoices.
//                 </p>
//               </div>

//               <div className="overflow-x-auto">
//                 <table className="w-full min-w-[1100px] border-collapse text-left">
//                   <thead className="bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
//                     <tr>
//                       <th className="px-4 py-3">Date</th>
//                       <th className="px-4 py-3">Operator</th>
//                       <th className="px-4 py-3">Booking</th>
//                       <th className="px-4 py-3">Passenger</th>
//                       <th className="px-4 py-3">Type</th>
//                       <th className="px-4 py-3">Seller</th>
//                       <th className="px-4 py-3">Buyer</th>
//                       <th className="px-4 py-3">Amount</th>
//                       <th className="px-4 py-3">Invoice</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {data.recentDocuments.map((document) => (
//                       <tr
//                         key={document.id}
//                         className="border-t border-zinc-800 text-sm text-zinc-200"
//                       >
//                         <td className="px-4 py-4 text-zinc-400">
//                           {formatDate(document.createdAt)}
//                         </td>
//                         <td className="px-4 py-4 font-semibold">
//                           {document.operatorName}
//                         </td>
//                         <td className="px-4 py-4">{document.bookingRef}</td>
//                         <td className="px-4 py-4">{document.passengerName}</td>
//                         <td className="px-4 py-4">
//                           <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
//                             {document.documentType}
//                           </span>
//                         </td>
//                         <td className="px-4 py-4">
//                           <div className="font-semibold">
//                             {document.sellerName}
//                           </div>
//                           <div className="text-xs text-zinc-500">
//                             TIN: {document.sellerTin}
//                           </div>
//                         </td>
//                         <td className="px-4 py-4">
//                           <div>{document.buyerName || "N/A"}</div>
//                           {document.buyerTin && (
//                             <div className="text-xs text-zinc-500">
//                               TIN: {document.buyerTin}
//                             </div>
//                           )}
//                         </td>
//                         <td className="px-4 py-4 font-bold">
//                           {formatRwf(document.grossAmountRwf)}
//                         </td>
//                         <td className="px-4 py-4">
//                           <div className="font-semibold">
//                             {document.mockInvoiceNumber}
//                           </div>
//                           <div className="text-xs text-zinc-500">
//                             Verify: {document.verificationCode}
//                           </div>
//                         </td>
//                       </tr>
//                     ))}

//                     {data.recentDocuments.length === 0 && (
//                       <tr>
//                         <td
//                           colSpan={9}
//                           className="px-4 py-10 text-center text-zinc-400"
//                         >
//                           No fiscal documents yet. Create passenger bookings first.
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </>
//         )}
//       </section>
//     </main>
//   );
// }
// function TabButton({
//   label,
//   active,
//   onClick
// }: {
//   label: string;
//   active: boolean;
//   onClick: () => void;
// }) {
//   return (
//     <button
//       onClick={onClick}
//       className={`rounded-2xl px-4 py-3 text-sm font-black transition ${
//         active
//           ? "bg-emerald-500 text-zinc-950"
//           : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
//       }`}
//     >
//       {label}
//     </button>
//   );
// }

// function MetricCard({
//   label,
//   value,
//   description
// }: {
//   label: string;
//   value: string;
//   description: string;
// }) {
//   return (
//     <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
//       <p className="text-sm font-bold uppercase tracking-wider text-zinc-400">
//         {label}
//       </p>
//       <p className="mt-3 text-3xl font-black text-white">{value}</p>
//       <p className="mt-2 text-sm text-zinc-400">{description}</p>
//     </div>
//   );
// }

// function Field({
//   label,
//   value,
//   onChange
// }: {
//   label: string;
//   value: string;
//   onChange: (value: string) => void;
// }) {
//   return (
//     <label className="mt-3 block">
//       <span className="text-sm font-bold text-zinc-300">{label}</span>
//       <input
//         value={value}
//         onChange={(event) => onChange(event.target.value)}
//         className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
//       />
//     </label>
//   );
// }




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

type AdminTab =
  | "OVERVIEW"
  | "OPERATORS"
  | "STAFF"
  | "NOTIFICATIONS"
  | "AUDIT";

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

  const [operators, setOperators] = useState<Operator[]>([]);
  const [creatingOperator, setCreatingOperator] = useState(false);

  const [loggingIn, setLoggingIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);

  const [operatorForm, setOperatorForm] = useState({
    legalName: "Akagera Mobility Ltd",
    tradingName: "Akagera Mobility",
    tin: "100000001",
    ruraLicenseNo: "TEST-RURA-1001",
    phoneNumber: "0788001001",
    email: "operator1001@example.test"
  });

  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [creatingUser, setCreatingUser] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("OVERVIEW");

  const [userForm, setUserForm] = useState({
    fullName: "Test Driver",
    phoneNumber: "0788555001",
    email: "driver001@example.test",
    password: "password123",
    role: "DRIVER",
    operatorId: ""
  });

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

    if (!response.ok) {
      throw new Error(JSON.stringify(result));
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
    setOperators([]);
    setError("");
  }

  async function loadOverview(accessToken = token) {
    if (!accessToken) return;

    setLoading(true);
    setError("");

    try {
      const result = await requestJson<AdminSettlementOverview>(
        "/api/admin/settlements/overview",
        undefined,
        accessToken
      );

      setData(result);
      await loadOperators(accessToken);
      await loadAuditLogs(accessToken);
      await loadAdminUsers(accessToken);
      await loadOperators(accessToken);
      await loadNotifications(accessToken);

    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load admin overview.";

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
    if (!accessToken) {
      console.log("No admin token, skipping notifications fetch");
      return;
    }

    try {
      console.log("Loading notifications...");

      const result = await requestJson<NotificationLog[]>(
        "/api/admin/notifications",
        undefined,
        accessToken
      );

      console.log("Notifications loaded:", result);

      setNotifications(result);
    } catch (err) {
      console.error("Notification load failed:", err);
      setError(
        err instanceof Error ? err.message : "Could not load notifications."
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user status.");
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
      setError(err instanceof Error ? err.message : "Could not load operators.");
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

      await loadOperators();
      await loadOverview();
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

      await loadOperators();
      await loadOverview();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update operator status."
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
            label="Audit Logs"
            active={activeTab === "AUDIT"}
            onClick={() => setActiveTab("AUDIT")}
          />
        </div>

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

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
                <h2 className="text-2xl font-black">Create Operator</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Platform admin only. Use test operator details during development.
                </p>

                <Field
                  label="Legal Name"
                  value={operatorForm.legalName}
                  onChange={(value) =>
                    setOperatorForm({ ...operatorForm, legalName: value })
                  }
                />

                <Field
                  label="Trading Name"
                  value={operatorForm.tradingName}
                  onChange={(value) =>
                    setOperatorForm({ ...operatorForm, tradingName: value })
                  }
                />

                <Field
                  label="TIN"
                  value={operatorForm.tin}
                  onChange={(value) =>
                    setOperatorForm({ ...operatorForm, tin: value })
                  }
                />

                <Field
                  label="RURA License No."
                  value={operatorForm.ruraLicenseNo}
                  onChange={(value) =>
                    setOperatorForm({ ...operatorForm, ruraLicenseNo: value })
                  }
                />

                <Field
                  label="Phone Number"
                  value={operatorForm.phoneNumber}
                  onChange={(value) =>
                    setOperatorForm({ ...operatorForm, phoneNumber: value })
                  }
                />

                <Field
                  label="Email"
                  value={operatorForm.email}
                  onChange={(value) =>
                    setOperatorForm({ ...operatorForm, email: value })
                  }
                />

                <button
                  onClick={createOperator}
                  disabled={creatingOperator}
                  className="mt-5 w-full rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingOperator ? "Creating..." : "Create Operator"}
                </button>
              </div>

              <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
                <h2 className="text-2xl font-black">Operators</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Registered operators visible only to platform admin.
                </p>

                <div className="mt-5 space-y-3">
                  {operators.map((operator) => (
                    <div
                      key={operator.id}
                      className="rounded-2xl bg-zinc-950 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black">{operator.tradingName}</p>
                          <p className="mt-1 text-sm text-zinc-400">
                            {operator.legalName}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            TIN: {operator.tin}
                          </p>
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
                            <button
                              onClick={() => updateOperatorStatus(operator.id, "APPROVED")}
                              className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                            >
                              Approve
                            </button>

                            <button
                              onClick={() => updateOperatorStatus(operator.id, "SUSPENDED")}
                              className="rounded-xl bg-amber-700 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600"
                            >
                              Suspend
                            </button>

                            <button
                              onClick={() => updateOperatorStatus(operator.id, "REJECTED")}
                              className="rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {operators.length === 0 && (
                    <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
                      No operators found.
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
                  <h2 className="text-2xl font-black">Create Staff User</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Create platform admins, operator admins, and drivers.
                  </p>

                  <Field
                    label="Full Name"
                    value={userForm.fullName}
                    onChange={(value) => setUserForm({ ...userForm, fullName: value })}
                  />

                  <Field
                    label="Phone Number"
                    value={userForm.phoneNumber}
                    onChange={(value) => setUserForm({ ...userForm, phoneNumber: value })}
                  />

                  <Field
                    label="Email"
                    value={userForm.email}
                    onChange={(value) => setUserForm({ ...userForm, email: value })}
                  />

                  <Field
                    label="Temporary Password"
                    value={userForm.password}
                    onChange={(value) => setUserForm({ ...userForm, password: value })}
                  />

                  <label className="mt-3 block">
                    <span className="text-sm font-bold text-zinc-300">Role</span>
                    <select
                      value={userForm.role}
                      onChange={(event) =>
                        setUserForm({ ...userForm, role: event.target.value })
                      }
                      className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                    >
                      <option value="DRIVER">DRIVER</option>
                      <option value="OPERATOR_ADMIN">OPERATOR_ADMIN</option>
                      <option value="PLATFORM_ADMIN">PLATFORM_ADMIN</option>
                    </select>
                  </label>

                  {userForm.role !== "PLATFORM_ADMIN" && (
                    <label className="mt-3 block">
                      <span className="text-sm font-bold text-zinc-300">Operator</span>
                      <select
                        value={userForm.operatorId}
                        onChange={(event) =>
                          setUserForm({ ...userForm, operatorId: event.target.value })
                        }
                        className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                      >
                        <option value="">Select operator</option>
                        {operators.map((operator) => (
                          <option key={operator.id} value={operator.id}>
                            {operator.tradingName} · {operator.status}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <button
                    onClick={createAdminUser}
                    disabled={creatingUser}
                    className="mt-5 w-full rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {creatingUser ? "Creating..." : "Create User"}
                  </button>
                </div>

                <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
                  <h2 className="text-2xl font-black">Staff Users</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Admin, operator, and driver accounts.
                  </p>

                  <div className="mt-5 space-y-3">
                    {adminUsers.map((staffUser) => (
                      <div key={staffUser.id} className="rounded-2xl bg-zinc-950 p-4">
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
                              onClick={() => updateAdminUserStatus(staffUser.id, !staffUser.isActive)}
                              className="rounded-xl bg-zinc-700 px-3 py-2 text-xs font-bold text-white hover:bg-zinc-600"
                            >
                              {staffUser.isActive ? "Disable" : "Enable"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {adminUsers.length === 0 && (
                      <p className="rounded-2xl bg-zinc-950 p-4 text-zinc-500">
                        No staff users found.
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl">
                <div className="border-b border-zinc-800 p-5">
                  <h2 className="text-2xl font-black">Notification Logs</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Mocked SMS ticket delivery records. Later this will connect to a real SMS provider.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] border-collapse text-left">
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
                      {notifications.map((notification) => (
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

                      {notifications.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-10 text-center text-zinc-400"
                          >
                            No notification logs yet. Create a passenger booking to generate a mock SMS record.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="border-b border-zinc-800 p-5">
                <h2 className="text-2xl font-black">Audit Logs</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Recent critical system actions including approvals, trip creation, ticket scans and boarding.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] border-collapse text-left">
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
                    {auditLogs.map((log) => (
                      <tr
                        key={log.id}
                        className="border-t border-zinc-800 text-sm text-zinc-200"
                      >
                        <td className="px-4 py-4 text-zinc-400">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-bold">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-semibold">{log.entityType}</td>
                        <td className="px-4 py-4 text-xs text-zinc-500">
                          {log.entityId || "N/A"}
                        </td>
                        <td className="px-4 py-4 text-xs text-zinc-500">
                          {log.actorUserId || "System"}
                        </td>
                        <td className="px-4 py-4">
                          <pre className="max-w-md overflow-x-auto rounded-xl bg-zinc-950 p-3 text-xs text-zinc-300">
                            {JSON.stringify(log.metadata || {}, null, 2)}
                          </pre>
                        </td>
                      </tr>
                    ))}

                    {auditLogs.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-10 text-center text-zinc-400"
                        >
                          No audit logs yet. Perform actions like approving operators or creating trips.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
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
          ? "bg-emerald-500 text-zinc-950"
          : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
      }`}
    >
      {label}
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
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
      <p className="text-sm font-bold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-white">{value}</p>
      <p className="mt-2 text-sm text-zinc-400">{description}</p>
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
      <span className="text-sm font-bold text-zinc-300">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
      />
    </label>
  );
}
