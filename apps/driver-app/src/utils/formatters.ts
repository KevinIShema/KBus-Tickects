export function formatRwf(value?: number | null) {
  return `${Number(value || 0).toLocaleString()} RWF`;
}

export function formatDateTime(value?: string | null) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString();
}

export function formatPublicNumber(value?: string | null) {
  if (!value) return "N/A";

  const clean = value.replace(/\D/g, "");

  if (clean.length === 8) {
    return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  }

  return value;
}
