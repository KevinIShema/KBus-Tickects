export function getReadableApiError(data: unknown) {
  if (!data || typeof data !== "object") {
    return "Something went wrong. Please try again.";
  }

  const record = data as {
    message?: unknown;
    error?: {
      message?: unknown;
    };
  };

  const message = record.error?.message || record.message;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  if (typeof message === "string") {
    return message;
  }

  return "Something went wrong. Check your network and try again.";
}
