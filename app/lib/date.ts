// Month/year formatting for date values that may be "YYYY-MM", "YYYY-MM-DD" or a full ISO timestamp.
//
// Do not call `new Date("2026-12")` here: a month-only string is parsed as UTC midnight, so in any
// UTC-negative timezone (all of the Americas) it renders as the *previous* month — Dec 2026 showed
// as "Nov 2026". Month-only strings are split by hand and built as a local date instead.

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const formatMonthYear = (value: string | null | undefined): string => {
  if (!value) return "";
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  // Year only (education rows).
  if (/^\d{4}$/.test(trimmed)) return trimmed;

  const m = trimmed.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    if (month >= 1 && month <= 12) return `${MONTHS[month - 1]} ${year}`;
    return trimmed;
  }

  // Full timestamps and anything else Date understands.
  const date = new Date(trimmed);
  if (!isNaN(date.getTime())) {
    return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }
  return trimmed;
};
