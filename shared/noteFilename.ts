/**
 * Whether `year-month-day` names a date that actually exists. The components
 * are round-tripped through a local Date and compared, so Feb 30, month 13,
 * day 0 and Feb 29 on a non-leap year all shift a component and fail, while
 * real dates (including leap days) survive unchanged. This mirrors
 * `isRealCalendarDate` in src/dateUtils.ts; it is duplicated here because
 * shared/ helpers must stay dependency-free and cannot import from src/.
 */
function isRealCalendarDateParts(year: number, month: number, day: number): boolean {
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
  );
}

/**
 * Whether the matched prefix names a real date (and, when a time part is
 * present, a real time of day). A generated prefix always comes from a real
 * clock reading, so digit strings like `2026-02-30` or `2026-02-11_25-99`
 * are not date prefixes at all — they are part of the note's own name and
 * must not be stripped from its title.
 */
function isRealDateTimePrefix(prefix: string): boolean {
  const parts = prefix.split(/[-_]/).map(Number);
  const [year, month, day, hour, minute, second] = parts;
  if (!isRealCalendarDateParts(year, month, day)) {
    return false;
  }
  if (hour !== undefined && (hour > 23 || minute > 59)) {
    return false;
  }
  if (second !== undefined && second > 59) {
    return false;
  }
  return true;
}

/**
 * Strip a leading date/datetime prefix from a filename stem.
 * Recognised patterns (separator = '-' or '_'):
 *   YYYY-MM-DD_HH-mm_  (e.g. 2026-02-11_15-40_)
 *   YYYY-MM-DD_HH-mm-ss_ (with seconds)
 *   YYYY-MM-DD_  or  YYYY_MM_DD_
 *   YYYY-MM-DD   (followed by space)
 * The date (and time, when present) must actually exist: a prefix such as
 * `2026-02-30_` or `2026-02-11_25-99_` is left in the title untouched.
 * Returns { title, datePrefix } where datePrefix is the matched date string
 * (without trailing separator), or empty string if none matched.
 */
export function stripDatePrefix(basename: string): { title: string; datePrefix: string } {
  const match = basename.match(
    /^(\d{4}[-_]\d{2}[-_]\d{2}(?:[-_]\d{2}[-_]\d{2}(?:[-_]\d{2})?)?)[-_ ](.*)/,
  );
  if (match && match[2] && isRealDateTimePrefix(match[1])) {
    return { title: match[2], datePrefix: match[1] };
  }
  return { title: basename, datePrefix: "" };
}

/** Convenience wrapper returning only the stripped title. */
export function stripDatePrefixTitle(stem: string): string {
  return stripDatePrefix(stem).title;
}
