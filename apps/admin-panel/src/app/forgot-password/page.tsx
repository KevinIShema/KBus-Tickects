"use client";

import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function submit() {
    console.log("API:", process.env.NEXT_PUBLIC_API_BASE_URL);

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/forgot-password-email`,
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
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Forgot Password</h1>

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        className="w-full p-3 border rounded mb-4"
      />

      <button
        onClick={submit}
        className="w-full bg-blue-600 text-white p-3 rounded"
      >
        Send Reset Link
      </button>

      {message && <p className="mt-4 text-green-500">{message}</p>}
    </div>
  );
}
