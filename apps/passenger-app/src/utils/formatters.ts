import type { CheckoutResponse } from "../types/passenger";

export function formatRwf(value: number) {
  return `${Number(value || 0).toLocaleString()} RWF`;
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  return new Date(value).toLocaleString();
}

export function formatPublicNumber(value?: string | null) {
  if (!value) {
    return "Pending";
  }

  const clean = value.replace(/\D/g, "");

  if (clean.length === 8) {
    return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  }

  return value;
}

export function getTicketNumber(result: CheckoutResponse | null) {
  return (
    result?.passengerTicket?.ticketNumber ||
    result?.ticket?.ticketNumber ||
    "Pending"
  );
}

export function getBookingNumber(result: CheckoutResponse | null) {
  return (
    result?.passengerTicket?.bookingNumber ||
    result?.booking?.bookingNumber ||
    "Pending"
  );
}

export function getQrPayload(result: CheckoutResponse | null) {
  return result?.passengerTicket?.qrPayload || result?.ticket?.qrPayload || "";
}
