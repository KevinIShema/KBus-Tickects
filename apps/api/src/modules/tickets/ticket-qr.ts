import { createHmac, randomBytes, timingSafeEqual } from "crypto";

type TicketQrPayload = {
  v: 1;
  type: "KBUS_TICKET";
  ticketId: string;
  bookingId: string;
  tripId: string;
  nonce: string;
  iat: number;
};

function base64UrlEncode(value: string) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(value: string) {
  let normalized = value.replace(/-/g, "+").replace(/_/g, "/");

  while (normalized.length % 4) {
    normalized += "=";
  }

  return Buffer.from(normalized, "base64").toString("utf8");
}

function getTicketQrSecret() {
  const secret = process.env.TICKET_QR_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("TICKET_QR_SECRET must be set and at least 32 characters.");
  }

  return secret;
}

function sign(value: string) {
  return createHmac("sha256", getTicketQrSecret())
    .update(value)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

export function createTicketQrPayload(params: {
  ticketId: string;
  bookingId: string;
  tripId: string;
}) {
  const payload: TicketQrPayload = {
    v: 1,
    type: "KBUS_TICKET",
    ticketId: params.ticketId,
    bookingId: params.bookingId,
    tripId: params.tripId,
    nonce: randomBytes(16).toString("hex"),
    iat: Math.floor(Date.now() / 1000)
  };

  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(encodedPayload);

  return `KBUS1.${encodedPayload}.${signature}`;
}

export function verifyTicketQrPayload(qrPayload: string) {
  const parts = qrPayload.trim().split(".");

  if (parts.length !== 3 || parts[0] !== "KBUS1") {
    throw new Error("Invalid QR format");
  }

  const [, encodedPayload, signature] = parts;
  const expectedSignature = sign(encodedPayload);

  const signatureBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    throw new Error("Invalid QR signature");
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload)) as TicketQrPayload;

  if (payload.type !== "KBUS_TICKET" || payload.v !== 1) {
    throw new Error("Invalid QR payload");
  }

  return payload;
}
