"use client";

import { useEffect, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function AcceptInvitePage() {
  const [token, setToken] = useState("");
  const [pageReady, setPageReady] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
    setPageReady(true);
  }, []);

  async function acceptInvitation() {
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (!token) {
        setError("Invitation token is missing from the link.");
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/accept-invitation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          token,
          password
        })
      });

      const result = await response.json();

      if (!response.ok) {
        const message =
          result?.error?.message ||
          result?.message ||
          "Could not accept invitation.";

        setError(Array.isArray(message) ? message.join(", ") : message);
        return;
      }

      setSuccess(
        "Invitation accepted. Your driver account is ready. Open the K-BUS Driver App and login with your email and new password."
      );

      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Could not connect to the API. Make sure the API is running.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!pageReady) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100">
        <section className="mx-auto flex min-h-screen max-w-lg items-center px-6 py-8">
          <div className="w-full rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl">
            <p className="text-slate-300">Loading invitation...</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex min-h-screen max-w-lg items-center px-6 py-8">
        <div className="w-full rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-300">
            K-BUS Invitation
          </p>

          <h1 className="mt-3 text-3xl font-black">Accept Driver Invitation</h1>

          <p className="mt-2 text-sm text-slate-400">
            Set your private password to activate your driver account.
          </p>

          {!token && (
            <div className="mt-5 rounded-2xl border border-red-800 bg-red-950 p-4 text-sm text-red-100">
              Invitation token is missing. Please use the full invitation link.
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-2xl border border-red-800 bg-red-950 p-4 text-sm text-red-100">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 rounded-2xl border border-emerald-800 bg-emerald-950 p-4 text-sm text-emerald-100">
              {success}
            </div>
          )}

          <label className="mt-6 block">
            <span className="text-sm font-bold text-slate-300">
              New Password
            </span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            />
          </label>

          <label className="mt-4 block">
            <span className="text-sm font-bold text-slate-300">
              Confirm Password
            </span>
            <input
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              type="password"
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            />
          </label>

          <button
            onClick={acceptInvitation}
            disabled={submitting || !token || Boolean(success)}
            className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Accepting Invitation..." : "Accept Invitation"}
          </button>

          <p className="mt-4 text-center text-xs text-slate-500">
            After accepting, login in the K-BUS Driver App with your email and password.
          </p>
        </div>
      </section>
    </main>
  );
}
