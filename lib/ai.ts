import type { Destination, Hotel, Tag } from "./data.ts";

// Runs in the browser (demo mode) and in the Node API (connected mode). All amounts are per-person INR estimates.

export type Slot = { time: string; title: string; cost: number; suggested?: boolean }; // suggested: free idea filled in by Claude on the API
export type Day = { n: number; theme: string; slots: Slot[]; meal: string };
export type Plan = {
  days: Day[];
  // stay + travel are fixed by the chosen hotel and trip length; the rest is flexible spend.
  breakdown: { stay: number; travel: number; food: number; local: number; activities: number; buffer: number };
  perDay: { food: number; local: number };
  nights: number; rate: number; rooms: number; travellers: number; // stay per person = rate × nights × rooms ÷ travellers
  share?: number; // plans saved before rooms/travellers: 2 = twin share
  adjustments: string[]; // what was trimmed to fit the budget, in order
  total: number; budget: number; over: number; // budget 0 = not shared yet; over > 0 → still above budget after trimming
};

const FREE = "Free time to explore";
// Rates are per room per night; up to 2 travellers share a room, so 3 people take 2 rooms.
export const occupancy = (travellers: number) => ({ rooms: Math.ceil(Math.max(1, travellers) / 2), people: Math.max(1, travellers) });

// Deterministic: same inputs → same plan. Prefs rank activities; with a budget, flexible costs are
// trimmed in a fixed order until the plan fits. The hotel, dates and length are never changed here.
export function generatePlan(d: Destination, h: Hotel, budget: number, prefs: Tag[], dayCount: number, travellers: number): Plan {
  const nights = Math.max(1, dayCount - 1), { rooms, people } = occupancy(travellers);
  const stay = Math.round((h.rate * nights * rooms) / people), travel = d.transport;
  const ranked = [...d.activities].sort((x, y) => Number(!prefs.includes(x.tag)) - Number(!prefs.includes(y.tag)));
  const queue = [...ranked];
  const pick = (time: string): Slot & { tag?: Tag } => { const a = queue.shift(); return a ? { time, title: a.title, cost: a.cost, tag: a.tag } : { time, title: FREE, cost: 0 }; };
  const days = Array.from({ length: dayCount }, (_, i) =>
    i === 0 ? [{ time: "Midday", title: `Arrive & check in at ${h.name}`, cost: 0 }, pick("Evening")]
    : i === dayCount - 1 ? [pick("Morning"), { time: "Afternoon", title: "Check out & depart", cost: 0 }]
    : [pick("Morning"), pick("Evening")]);
  const slots = days.flat() as (Slot & { tag?: Tag })[];

  let food = Math.round(d.foodPerDay * (prefs.includes("food") ? 1.25 : 1)), local = Math.round(d.foodPerDay * 0.4);
  const sum = () => {
    const activities = slots.reduce((s, x) => s + x.cost, 0), flex = food * dayCount + local * dayCount + activities;
    const buffer = Math.round(flex * 0.1);
    return { stay, travel, food: food * dayCount, local: local * dayCount, activities, buffer, total: stay + travel + flex + buffer };
  };
  const adjustments: string[] = [];
  const fits = () => !budget || sum().total <= budget;
  // Swap paid activities for free ones, most expensive first, until the plan fits.
  const dropped: { slot: Slot & { tag?: Tag }; was: Slot & { tag?: Tag } }[] = [];
  const drop = (preferred: boolean) => {
    const paid = slots.filter((s) => s.cost > 0 && prefs.includes(s.tag!) === preferred).sort((x, y) => y.cost - x.cost);
    for (const s of paid) {
      if (fits()) break;
      const free = queue.findIndex((a) => a.cost === 0);
      const alt = free >= 0 ? queue.splice(free, 1)[0] : null;
      dropped.push({ slot: s, was: { ...s } });
      Object.assign(s, alt ? { title: alt.title, cost: 0, tag: alt.tag } : { title: FREE, cost: 0, tag: undefined });
    }
  };
  const steps: [() => void, () => boolean][] = [
    [() => { local = Math.round(d.foodPerDay * 0.2); adjustments.push("Local transport by bus and shared cabs"); }, () => true],
    [() => { food = d.foodPerDay; adjustments.push("Standard meals instead of food-focused dining"); }, () => prefs.includes("food")],
    [() => drop(false), () => true],
    [() => { food = Math.round(d.foodPerDay * 0.7); adjustments.push("Budget meals (local eateries)"); }, () => true],
    [() => drop(true), () => true],
  ];
  for (const [run, applies] of steps) { if (fits()) break; if (applies()) run(); }
  // Later cuts (e.g. budget meals) can free room: bring dropped activities back, favourites and cheapest first.
  for (const x of [...dropped].sort((a, b) => Number(prefs.includes(b.was.tag!)) - Number(prefs.includes(a.was.tag!)) || a.was.cost - b.was.cost)) {
    const now = { ...x.slot };
    Object.assign(x.slot, x.was);
    if (fits()) dropped.splice(dropped.indexOf(x), 1); else Object.assign(x.slot, now);
  }
  if (dropped.length) adjustments.push(`Swapped ${dropped.length} paid ${dropped.length === 1 ? "activity" : "activities"} for free ones (saves ₹${dropped.reduce((t, x) => t + x.was.cost, 0).toLocaleString("en-IN")})`);

  const b = sum();
  const out: Day[] = days.map((s, i) => {
    const main = s.find((x) => !/^(Arrive|Check out)/.test(x.title));
    return { n: i + 1, theme: main?.title ?? "Explore", slots: s.map(({ time, title, cost }) => ({ time, title, cost })), meal: `Try local favourites near ${h.area}` };
  });
  return {
    days: out, breakdown: { stay: b.stay, travel: b.travel, food: b.food, local: b.local, activities: b.activities, buffer: b.buffer },
    perDay: { food, local }, nights, rate: h.rate, rooms, travellers: people, adjustments,
    total: b.total, budget, over: budget ? Math.max(0, b.total - budget) : 0,
  };
}

// Options for a plan that still doesn't fit. Suggestions only: the caller asks the user before changing anything.
export function alternatives(d: Destination, h: Hotel, budget: number, prefs: Tag[], dayCount: number, travellers: number, liked: Hotel[]) {
  const hotels = liked.filter((x) => x.id !== h.id && x.rate < h.rate)
    .map((x) => ({ hotel: x, plan: generatePlan(d, x, budget, prefs, dayCount, travellers) }))
    .sort((a, b) => a.plan.total - b.plan.total);
  let shorter: { days: number; plan: Plan } | null = null;
  for (let n = dayCount - 1; n >= 2 && !shorter; n--) { const plan = generatePlan(d, h, budget, prefs, n, travellers); if (!plan.over) shorter = { days: n, plan }; }
  return { hotels, shorter };
}

// Deterministic simulated votes: hash(name+item) → like/skip.
export function simVote(member: string, item: string): boolean {
  let h = 7;
  for (const c of member + "|" + item) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 100 < 62;
}
