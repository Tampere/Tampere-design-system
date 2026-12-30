import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat.js';
import 'dayjs/locale/fi.js';

// Without this plugin dayjs leaves the `LL` token below unexpanded.
dayjs.extend(localizedFormat);

/** The calendar's only language for now; #278 replaces it with a prop. */
export const CALENDAR_LOCALE = 'fi';

/**
 * Weekday and full date, e.g. "perjantai 16. lokakuuta 2026". `LL` rather than
 * `D. MMMM YYYY`, because the locale's `LL` has the partitive month ("lokakuuta")
 * Finnish needs in a full date and `MMMM` alone only the nominative.
 */
export function formatFullDate(date: Date | string): string {
  return dayjs(date).locale(CALENDAR_LOCALE).format('dddd LL');
}
