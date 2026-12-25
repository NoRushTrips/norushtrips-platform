// Months of the year a journey is best travelled, read from its "Best time" text (owner request,
// 25 December 2026: the Journeys page's Travel month filter). The text is written freely in the
// admin, e.g. "June – September", "February – April" or "Spring · Autumn"; season names are read
// through the destination's seasons ("Spring": "Late March – May").

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type SeasonMonths = { name: string; months: string };

const ALL = Array.from({ length: 12 }, (_, i) => i + 1);

function monthAt(word: string): number | undefined {
  const w = word.toLowerCase();
  if (w.length < 3) return undefined;
  const i = MONTH_NAMES.findIndex((m) => m.toLowerCase().startsWith(w.slice(0, 3)));
  // "Mar" and "March" count; "Mayday" or "Junior" do not.
  return i >= 0 && MONTH_NAMES[i]!.toLowerCase().startsWith(w) ? i + 1 : undefined;
}

/** Months from one part of the text: a month, or a range "June – September" (wrapping the year). */
function monthsInPart(part: string): number[] {
  const found: number[] = [];
  let range = false;
  for (const token of part.split(/(\s+|–|—|-|\bto\b|\btill\b|\buntil\b)/i)) {
    const t = token.trim();
    if (!t) continue;
    if (/^(–|—|-|to|till|until)$/i.test(t)) {
      range = found.length > 0;
      continue;
    }
    const month = monthAt(t.replace(/[^a-z]/gi, ""));
    if (month === undefined) continue;
    const from = found.at(-1);
    if (range && from !== undefined) {
      for (let m = (from % 12) + 1; m !== month; m = (m % 12) + 1) found.push(m);
    }
    found.push(month);
    range = false;
  }
  return found;
}

/**
 * The months (1–12, in order) a journey is best travelled. Every month for "Any time" or
 * "Year-round"; none when the text names no month or season, so the caller can decide.
 */
export function bestMonths(text: string, seasons: SeasonMonths[] = []): number[] {
  const lower = text.toLowerCase();
  if (/\b(any|all year|year[- ]round|anytime)\b/.test(lower)) return ALL;
  const months = new Set<number>();
  for (const part of text.split(/[·,/&;]|\band\b/i)) {
    const season = seasons.find((s) => part.toLowerCase().includes(s.name.toLowerCase()));
    for (const m of monthsInPart(season ? season.months : part)) months.add(m);
  }
  return [...months].sort((a, b) => a - b);
}
