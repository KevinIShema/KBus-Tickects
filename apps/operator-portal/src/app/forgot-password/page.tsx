"use client";

import { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function OperatorForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function sendResetLink() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/forgot-password-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      setMessage(
        data.message ||
        "If the email exists, a reset link has been sent."
      );
    } catch {
      setMessage("Failed to send reset email");
    }

    setLoading(false);
  }

  return (
    <div className="mx-auto mt-20 max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Forgot Password</h1>

      <input
        className="w-full rounded border p-3"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button
        className="mt-4 w-full rounded bg-blue-600 p-3 text-white"
        onClick={sendResetLink}
        disabled={loading}
      >
        {loading ? "Sending..." : "Send Reset Link"}
      </button>

      {message && (
        <p className="mt-4 text-green-500 text-sm font-medium">
          {message}
        </p>
      )}

    </div>
  );
}
