"use client";

import { useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Enter your email address.");
      setMessage("");
      return;
    }

    setSending(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/forgot-password-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: cleanEmail
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data?.error?.message ||
            data?.message ||
            "Could not send reset email."
        );
        return;
      }

      setMessage(
        data.message ||
          "If the email exists, a reset link has been sent."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the API."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        Forgot Password
      </h1>

      <input
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email"
        className="w-full p-3 border rounded mb-4"
      />

      <button
        onClick={submit}
        disabled={sending}
        className="w-full bg-blue-600 text-white p-3 rounded disabled:opacity-60"
      >
        {sending ? "Sending..." : "Send Reset Link"}
      </button>

      {message && (
        <p className="mt-4 text-green-500">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-4 text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}