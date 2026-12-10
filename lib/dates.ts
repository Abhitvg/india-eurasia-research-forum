// Editors type dates by hand: "27th October 2026", "02 December, 2026", "April 2026", "2026".
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** What was actually typed: a year, and a month and day only if given. */
function dateParts(text?: string): { year: number; month?: number; day?: number } | null {
  const words = (text ?? '').toLowerCase().replace(/(\d+)(st|nd|rd|th)\b/g, '$1').split(/[\s,./-]+/).filter(Boolean);
  const year = words.find((w) => /^(19|20)\d\d$/.test(w));
  if (!year) return null;
  const month = words.map((w) => MONTHS.indexOf(w.slice(0, 3))).find((m) => m >= 0);
  const day = month === undefined ? undefined : words.find((w) => /^\d{1,2}$/.test(w));
  return { year: Number(year), month, day: day ? Number(day) : undefined };
}

/** Returns null when no year can be found. */
export function parseDate(text?: string): Date | null {
  const parts = dateParts(text);
  return parts && new Date(Date.UTC(parts.year, parts.month ?? 0, parts.day ?? 1));
}

/** "2026", "2026-04" or "2026-04-09": never claims more precision than the editor gave. */
export function isoDate(text?: string): string | undefined {
  const parts = dateParts(text);
  if (!parts) return undefined;
  const two = (n: number) => String(n).padStart(2, '0');
  return [parts.year, parts.month === undefined ? null : two(parts.month + 1), parts.day === undefined ? null : two(parts.day)]
    .filter((part) => part !== null).join('-');
}

/** True once the day (or the month or year, when that is all that was typed) has ended. Free text such as "Ongoing" is never past. */
export function isPast(text: string | undefined, now: Date = new Date()): boolean {
  const parts = dateParts(text);
  if (!parts) return false;
  const { year, month, day } = parts;
  const end = day !== undefined ? Date.UTC(year, month!, day + 1) : month !== undefined ? Date.UTC(year, month + 1, 1) : Date.UTC(year + 1, 0, 1);
  return now.getTime() >= end;
}

/** Newest first. Entries on the same date keep the later-added one on top; undated ones go last. */
export function newestFirst<T extends { date: string }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index, time: parseDate(item.date)?.getTime() ?? -Infinity }))
    .sort((a, b) => b.time - a.time || b.index - a.index)
    .map(({ item }) => item);
}
