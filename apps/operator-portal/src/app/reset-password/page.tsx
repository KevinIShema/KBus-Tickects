// "use client";
// export const dynamic = "force-dynamic";
// export const revalidate = 0;
// export const fetchCache = "force-no-store";



// import { useSearchParams } from "next/navigation";
// import { useState } from "react";

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// export default function OperatorResetPasswordPage() {
//   const params = useSearchParams();
//   const token = params.get("token") || "";

//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);

//   async function resetPassword() {
//     if (password !== confirmPassword) {
//       setMessage("Passwords do not match");
//       return;
//     }

//     setLoading(true);
//     setMessage("");

//     try {
//       const response = await fetch(
//         `${API_BASE_URL}/api/auth/reset-password-email`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             token,
//             newPassword: password
//           })
//         }
//       );

//       const data = await response.json();
//       setMessage(data.message);
//     } catch {
//       setMessage("Failed to reset password");
//     }

//     setLoading(false);
//   }

//   return (
//     <div className="mx-auto mt-20 max-w-md">
//       <h1 className="mb-6 text-2xl font-bold">Reset Password</h1>

//       <input
//         type="password"
//         className="mb-4 w-full rounded border p-3"
//         placeholder="New Password"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)}
//       />

//       <input
//         type="password"
//         className="w-full rounded border p-3"
//         placeholder="Confirm Password"
//         value={confirmPassword}
//         onChange={(e) => setConfirmPassword(e.target.value)}
//       />

//       <button
//         className="mt-4 w-full rounded bg-green-600 p-3 text-white"
//         onClick={resetPassword}
//         disabled={loading}
//       >
//         {loading ? "Updating..." : "Update Password"}
//       </button>

//       {message && <p className="mt-4 text-sm">{message}</p>}
//     </div>
//   );
// }



"use client";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function ResetPasswordPage() {
  const params = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function resetPassword() {
    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/reset-password-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token,
            newPassword: password
          })
        }
      );

      const data = await response.json();
      setMessage(data.message);
    } catch {
      setMessage("Failed to reset password");
    }

    setLoading(false);
  }

  return (
    <div className="mx-auto mt-20 max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Reset Password</h1>

      <input
        type="password"
        className="mb-4 w-full rounded border p-3"
        placeholder="New Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <input
        type="password"
        className="w-full rounded border p-3"
        placeholder="Confirm Password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      <button
        className="mt-4 w-full rounded bg-green-600 p-3 text-white"
        onClick={resetPassword}
        disabled={loading}
      >
        {loading ? "Updating..." : "Update Password"}
      </button>

      {message && <p className="mt-4 text-sm">{message}</p>}
    </div>
  );
}

