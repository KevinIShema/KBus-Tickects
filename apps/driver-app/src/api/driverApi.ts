import { API_BASE_URL } from "../constants/config";
import type { ChangePasswordInput, LoginInput, LoginResponse } from "../types/auth";
import type { DriverStatsPeriod, DriverStatsResponse } from "../types/stats";
import type { DriverVerifyResponse } from "../types/tickets";

export class ApiRequestError extends Error {
  status?: number;
  data?: unknown;

  constructor(message: string, status?: number, data?: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.data = data;
  }
}

async function parseResponse(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function requestJson<T>(path: string, options: RequestInit = {}) {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new ApiRequestError(
      "Could not connect to the K-BUS API. Check API server, Wi-Fi, IP address, and firewall."
    );
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new ApiRequestError("API request failed", response.status, data);
  }

  return data as T;
}

function jsonHeaders(token?: string) {
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function loginDriver(input: LoginInput) {
  return requestJson<LoginResponse>("/api/auth/login", {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({
      email: input.email.trim(),
      password: input.password,
    }),
  });
}

export function sendForgotPasswordEmail(email: string) {
  return requestJson<{ message?: string }>("/api/auth/forgot-password-email", {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({ email: email.trim() }),
  });
}

export function changeDriverPassword(token: string, input: ChangePasswordInput) {
  return requestJson<{ message?: string }>("/api/auth/change-password", {
    method: "POST",
    headers: jsonHeaders(token),
    body: JSON.stringify(input),
  });
}

export function getDriverStats(token: string, period: DriverStatsPeriod) {
  return requestJson<DriverStatsResponse>(
    `/api/tickets/driver-stats?period=${encodeURIComponent(period)}`,
    {
      method: "GET",
      headers: jsonHeaders(token),
    }
  );
}

export function verifyDriverTicket(token: string, ticketRef: string) {
  return requestJson<DriverVerifyResponse>("/api/tickets/verify-driver", {
    method: "POST",
    headers: jsonHeaders(token),
    body: JSON.stringify({ ticketRef }),
  });
}

export function markTicketUsed(token: string, ticketRef: string) {
  return requestJson<{ message?: string }>("/api/tickets/mark-used", {
    method: "POST",
    headers: jsonHeaders(token),
    body: JSON.stringify({ ticketRef }),
  });
}
