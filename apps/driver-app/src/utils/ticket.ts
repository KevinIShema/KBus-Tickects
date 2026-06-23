export function cleanTicketInput(value: string) {
  return value.replace(/\s+/g, "").trim();
}

export function extractTicketCode(scannedData: string) {
  const trimmed = scannedData.trim();

  try {
    const parsed = JSON.parse(trimmed);

    if (parsed.ticketNumber && typeof parsed.ticketNumber === "string") {
      return parsed.ticketNumber;
    }

    if (parsed.ticketRef && typeof parsed.ticketRef === "string") {
      return parsed.ticketRef;
    }

    if (parsed.ticket?.ticketNumber && typeof parsed.ticket.ticketNumber === "string") {
      return parsed.ticket.ticketNumber;
    }

    if (parsed.ticket?.ticketRef && typeof parsed.ticket.ticketRef === "string") {
      return parsed.ticket.ticketRef;
    }
  } catch {
    // Not JSON. Treat as direct manual ticket number/code.
  }

  return trimmed;
}
