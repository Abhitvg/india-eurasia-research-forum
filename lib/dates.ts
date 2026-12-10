// Editors type dates by hand: "27th October 2026", "02 December, 2026", "April 2026", "2026".
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Returns null when no year can be found. */
export function parseDate(text?: string): Date | null {
  const words = (text ?? '').toLowerCase().replace(/(\d+)(st|nd|rd|th)\b/g, '$1').split(/[\s,./-]+/).filter(Boolean);
  const year = words.find((w) => /^(19|20)\d\d$/.test(w));
  if (!year) return null;
  const month = words.map((w) => MONTHS.indexOf(w.slice(0, 3))).find((m) => m >= 0);
  const day = words.find((w) => /^\d{1,2}$/.test(w));
  return new Date(Date.UTC(Number(year), month ?? 0, month !== undefined && day ? Number(day) : 1));
}

/** Newest first. Entries on the same date keep the later-added one on top; undated ones go last. */
export function newestFirst<T extends { date: string }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index, time: parseDate(item.date)?.getTime() ?? -Infinity }))
    .sort((a, b) => b.time - a.time || b.index - a.index)
    .map(({ item }) => item);
}
