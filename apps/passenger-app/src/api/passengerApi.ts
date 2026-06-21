import { API_BASE_URL } from "../constants/config";
import { getReadableApiError } from "../utils/apiError";

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
  token = ""
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {})
    }
  });

  const responseText = await response.text();
  let data: unknown = null;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(getReadableApiError(data));
  }

  return data as T;
}
