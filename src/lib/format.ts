import { format, parse } from "date-fns";

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price ?? 0);

export const formatDuration = (minutes: number) => {
  if (!minutes) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
};

export const safeFormatDate = (
  value: Date | string | null | undefined,
  fmt: string,
  fallback = "—"
) => {
  if (!value) return fallback;
  const d =
    value instanceof Date ? value : parseDbDate(value) ?? new Date(value);
  if (!d || Number.isNaN(d.getTime())) return fallback;
  return format(d, fmt);
};

// Build a Date object from a date string ("YYYY-MM-DD") and time string
// ("HH:MM" or "HH:MM:SS"). Returns null if inputs are invalid.
export const combineDateTime = (
  dateStr: string | Date,
  timeStr: string
): Date | null => {
  const dateOnly =
    dateStr instanceof Date
      ? format(dateStr, "yyyy-MM-dd")
      : dateStr.slice(0, 10);
  const time = timeStr?.length === 5 ? `${timeStr}:00` : timeStr;
  if (!time) return null;
  const composed = `${dateOnly} ${time}`;
  const parsed = parse(composed, "yyyy-MM-dd HH:mm:ss", new Date());
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const parseDbDate = (value: string | Date | null | undefined) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  // Treat plain date strings as local
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (ymdMatch) {
    const [, y, m, d] = ymdMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const toDbDate = (date: Date) => format(date, "yyyy-MM-dd");
export const toDbTime = (date: Date) => format(date, "HH:mm:ss");

export const formatTimeLabel = (date: Date) => format(date, "h:mm a");
export const formatDateLong = (date: Date) =>
  format(date, "EEEE, MMMM d, yyyy");
