// Gazetted holidays for Central Government offices in Delhi/New Delhi (DoPT O.M. No. 12/2/2023-JCA, 16 July 2026, for 2027;
// Christmas 2026 from the 2026 list). Other states differ, and moon-based dates (Id, Muharram) can shift by a day.
// shortcut: hand-copied yearly list; add next year's DoPT list (published each July) to keep suggestions coming.
export const HOLIDAYS: [string, string][] = [
  ["2026-12-25", "Christmas"],
  ["2027-01-26", "Republic Day"], ["2027-03-10", "Id-ul-Fitr"], ["2027-03-23", "Holi"], ["2027-03-26", "Good Friday"],
  ["2027-04-15", "Ram Navami"], ["2027-04-19", "Mahavir Jayanti"], ["2027-05-17", "Id-ul-Zuha (Bakrid)"], ["2027-05-20", "Buddha Purnima"],
  ["2027-06-16", "Muharram"], ["2027-08-15", "Independence Day"], ["2027-08-25", "Janmashtami"], ["2027-10-02", "Gandhi Jayanti"],
  ["2027-10-09", "Dussehra"], ["2027-10-29", "Diwali"], ["2027-11-14", "Guru Nanak Jayanti"], ["2027-12-25", "Christmas"],
];

export type LongWeekend = { start: string; end: string; days: number; leave: string[]; names: string[] };
// Local calendar dates only (no Date→UTC conversion), so nothing shifts by a day.
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Breaks of 3+ days built from weekends and holidays, taking at most one day of leave (e.g. the Friday after a
// Thursday holiday). Holidays that land on a weekend give no extra day, so they don't count. Next `count` from `today`.
export function longWeekends(today = new Date(), count = 4): LongWeekend[] {
  const hol = new Map(HOLIDAYS);
  const off = (d: Date, leave?: string) => d.getDay() === 0 || d.getDay() === 6 || hol.has(iso(d)) || iso(d) === leave;
  const out = new Map<string, LongWeekend>();
  for (const [h] of HOLIDAYS) {
    const day = parse(h);
    if (day.getDay() === 0 || day.getDay() === 6 || h < iso(today)) continue;
    let best: LongWeekend | null = null;
    // No leave, or one working day within 3 days of the holiday taken off; keep the longest break.
    for (const leave of [undefined, ...[-3, -2, -1, 1, 2, 3].map((k) => add(day, k)).filter((d) => !off(d)).map(iso)]) {
      let s = day, e = day;
      while (off(add(s, -1), leave)) s = add(s, -1);
      while (off(add(e, 1), leave)) e = add(e, 1);
      const days = Math.round((e.getTime() - s.getTime()) / 864e5) + 1;
      if (days < 3 || (leave && (leave < iso(s) || leave > iso(e)))) continue;
      const lw = { start: iso(s), end: iso(e), days, leave: leave ? [leave] : [], names: [] as string[] };
      if (!best || days > best.days + (lw.leave.length - best.leave.length) * 1) best = lw; // one leave day must buy more than one extra day
    }
    if (!best || best.start < iso(today)) continue;
    const key = best.start + best.end, seen = out.get(key) ?? best;
    for (let d = parse(best.start); iso(d) <= best.end; d = add(d, 1)) { const n = hol.get(iso(d)); if (n && !seen.names.includes(n)) seen.names.push(n); }
    out.set(key, seen);
  }
  return [...out.values()].sort((a, b) => a.start.localeCompare(b.start)).slice(0, count);
}
