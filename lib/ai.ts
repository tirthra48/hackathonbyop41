import type { Activity, Destination, Hotel, Tag } from "./data.ts";
import { PLACES, type Pt as Place } from "./places.ts";

// Runs in the browser (demo mode) and in the Node API (connected mode). All amounts are per-person INR estimates.

export type Slot = { time: string; title: string; cost: number; suggested?: boolean }; // suggested: free idea filled in by Claude on the API
// travel: that day's hotel → stops → hotel distance from checked coordinates, with a time estimate (no routing data).
export type Day = { n: number; theme: string; slots: Slot[]; meal: string; travel?: { km: number; min: number } };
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
type Pt = { lat: number; lng: number };
export const km = (a: Pt, b: Pt) => {
  const r = Math.PI / 180, x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
// Estimate only: straight-line km × 1.3 for winding roads, at an average 30 km/h, rounded to 5 minutes.
export const travelMin = (straightKm: number) => Math.max(5, Math.round((straightKm * 1.3 * 2) / 5) * 5);
// The day's travel (hotel → stops → hotel), from checked coordinates. No routing data, so it's labelled an estimate.
export const travelText = (t: { km: number; min: number }) => `Travel today: about ${t.km < 1 ? "under 1" : t.km} km, roughly ${t.min} min (estimate from straight-line distance, not live routes)`;
const NEAR = 10; // km from an area's first stop that still counts as the same area
// Where the hotel is, from our checked points: its area, or a stop with the same place name. Unknown → undefined.
export const hotelPoint = (d: Destination, h: Hotel): Place | undefined => {
  const p = PLACES[d.id];
  return p?.areas[h.area] ?? Object.values(p?.stops ?? {}).find((x) => x.place === h.area);
};

type A = Activity & { pt?: Pt };
type S = Slot & { tag?: Tag; pt?: Pt };
const slot = (time: string, a?: A): S => (a ? { time, title: a.title, cost: a.cost, tag: a.tag, pt: a.pt } : { time, title: FREE, cost: 0 });

// One area per sightseeing day. Stops with checked coordinates are grouped into areas (each area = the best-ranked
// unused stop plus every stop within NEAR km of it), and each full day gets one area, best-ranked areas first.
// An area with a single stop is a dedicated outing; its other slot stays free rather than pairing it with a far stop.
// Arrival evening and departure morning only take a stop near the hotel, so those days stay light.
// Stops without coordinates are never treated as near anything: they only fill otherwise empty days.
// Too little location data (e.g. custom places) → fill in preference order, as before.
// Logistics rows (arrival, transfers, check-in/out, rest) aren't sightseeing: no pin of their own, never a day's theme.
export const LOGISTICS = /^(Arrive|Transfer to|Check in|Settle in|Check out|Depart)/;

function arrange(d: Destination, h: Hotel, ranked: A[], hotelPt: Pt | undefined, dayCount: number) {
  const arrival = PLACES[d.id]?.arrival;
  const leg = arrival && hotelPt ? km(arrival, hotelPt) : null; // straight-line arrival ↔ hotel
  const est = leg == null ? "" : ` · about ${Math.round(leg)} km, roughly ${travelMin(leg)} min (estimate)`;
  const row = (time: string, title: string): S => ({ time, title, cost: 0 });
  // Day 1: arrival point → named transfer → check-in or luggage drop → time to settle in, then an optional outing.
  const firstDay = (outing?: A) => [
    row("Arrival", arrival ? `Arrive at ${arrival.place} (suggested arrival point)` : `Arrive in ${d.name}`),
    row("Transfer", `Transfer to ${h.name}${est}`),
    row("Midday", `Check in or drop luggage at ${h.name}`),
    row("Afternoon", "Settle in and relax"),
    slot("Evening", outing),
  ];
  // Departure day: at most one light stop on the way, then check-out and the transfer back.
  const lastDay = (stop?: A) => [
    slot("Morning", stop),
    row("Midday", `Check out of ${h.name}`),
    ...(arrival ? [row("Transfer", `Transfer to ${arrival.place}${est}`), row("Afternoon", `Depart from ${arrival.place}`)] : [row("Afternoon", `Depart from ${d.name}`)]),
  ];
  const located = ranked.filter((a) => a.pt);
  if (located.length < 2) { // too little location data (e.g. custom places): preference order, light first and last days
    const q = [...ranked], pick = (t: string) => slot(t, q.shift());
    const mid = Array.from({ length: Math.max(0, dayCount - 2) }, () => [pick("Morning"), pick("Evening")]);
    return { days: [firstDay(), ...mid, lastDay()], left: q };
  }
  const areas: A[][] = [], rest = [...located];
  while (rest.length) { const seed = rest[0], area = rest.filter((a) => km(seed.pt!, a.pt!) <= NEAR); areas.push(area); for (const a of area) rest.splice(rest.indexOf(a), 1); }
  const used = new Set<A>(), take = (a?: A) => (a && used.add(a), a);
  const mid: S[][] = [];
  for (let i = 0, k = 0; i < dayCount - 2; i++) {
    // Next area that still has stops, round-robin so every area gets a day before any gets a second.
    const open = areas.filter((ar) => ar.some((a) => !used.has(a)));
    const area = open.length ? open[k++ % open.length] : null;
    const acts = area ? area.filter((a) => !used.has(a)).slice(0, 2) : [];
    if (!acts.length) { const u = ranked.filter((a) => !a.pt && !used.has(a)).slice(0, 2); mid.push([slot("Morning", take(u[0])), slot("Evening", take(u[1]))]); continue; }
    acts.forEach(take);
    mid.push([slot("Morning", acts[0]), slot("Evening", acts[1])]);
  }
  // Closest areas first from the hotel; far areas become later dedicated outings (never the departure day).
  const away = (day: S[]) => { const p = day.find((x) => x.pt)?.pt; return p && hotelPt ? km(hotelPt, p) : Infinity; };
  mid.sort((x, y) => away(x) - away(y));
  // Optional outings only near the hotel and never back toward the arrival point (no doubling back after check-in).
  const toward = (a: A) => !!arrival && !!hotelPt && km(arrival, a.pt!) < km(arrival, hotelPt) - 1;
  const near = (ok: (a: A) => boolean) => take(hotelPt ? located.find((a) => !used.has(a) && km(hotelPt, a.pt!) <= NEAR && ok(a)) : undefined);
  const outing = leg == null || travelMin(leg) <= 90 ? near((a) => !toward(a)) : undefined; // only if the arrival transfer leaves time
  // Departure morning: a stop that is on the way (not further from the departure point than the hotel).
  const stop = near((a) => !arrival || !hotelPt || km(arrival, a.pt!) <= km(arrival, hotelPt) + 2);
  return { days: [firstDay(outing), ...mid, lastDay(stop)], left: ranked.filter((a) => !used.has(a)) };
}
// Rates are per room per night; up to 2 travellers share a room, so 3 people take 2 rooms.
export const occupancy = (travellers: number) => ({ rooms: Math.ceil(Math.max(1, travellers) / 2), people: Math.max(1, travellers) });

// Deterministic: same inputs → same plan. Prefs rank activities; with a budget, flexible costs are
// trimmed in a fixed order until the plan fits. The hotel, dates and length are never changed here.
export function generatePlan(d: Destination, h: Hotel, budget: number, prefs: Tag[], dayCount: number, travellers: number): Plan {
  const nights = Math.max(1, dayCount - 1), { rooms, people } = occupancy(travellers);
  const stay = Math.round((h.rate * nights * rooms) / people), travel = d.transport;
  const stops = PLACES[d.id]?.stops ?? {}, hotelPt = hotelPoint(d, h);
  const ranked: A[] = [...d.activities].sort((x, y) => Number(!prefs.includes(x.tag)) - Number(!prefs.includes(y.tag))).map((a) => ({ ...a, pt: stops[a.title] }));
  const { days, left: queue } = arrange(d, h, ranked, hotelPt, dayCount);
  const slots = days.flat();

  let food = Math.round(d.foodPerDay * (prefs.includes("food") ? 1.25 : 1)), local = Math.round(d.foodPerDay * 0.4);
  const sum = () => {
    const activities = slots.reduce((s, x) => s + x.cost, 0), flex = food * dayCount + local * dayCount + activities;
    const buffer = Math.round(flex * 0.1);
    return { stay, travel, food: food * dayCount, local: local * dayCount, activities, buffer, total: stay + travel + flex + buffer };
  };
  const adjustments: string[] = [];
  const fits = () => !budget || sum().total <= budget;
  // Swap paid activities for free ones, most expensive first, until the plan fits.
  const dropped: { slot: S; was: S }[] = [];
  const drop = (preferred: boolean) => {
    const paid = slots.filter((s) => s.cost > 0 && prefs.includes(s.tag!) === preferred).sort((x, y) => y.cost - x.cost);
    for (const s of paid) {
      if (fits()) break;
      // A free stand-in only if it's in the same area (or both have unknown locations), so a day never zigzags.
      const free = queue.findIndex((a) => a.cost === 0 && (s.pt && a.pt ? km(s.pt, a.pt) <= NEAR : !s.pt && !a.pt));
      const alt = free >= 0 ? queue.splice(free, 1)[0] : null;
      dropped.push({ slot: s, was: { ...s } });
      Object.assign(s, alt ? { title: alt.title, cost: 0, tag: alt.tag, pt: alt.pt } : { title: FREE, cost: 0, tag: undefined, pt: undefined });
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
    const main = i === 0 ? { title: "Arrival and settling in" } : s.find((x) => !LOGISTICS.test(x.title) && x.title !== FREE) ?? s.find((x) => x.title === FREE);
    // Travel for the day: hotel → each located stop in order → back to the hotel (arrival/departure legs excluded).
    const pts = s.filter((x) => x.pt).map((x) => x.pt!), path = hotelPt && pts.length ? [hotelPt, ...pts, hotelPt] : pts;
    const dist = path.slice(1).reduce((t, p, j) => t + km(path[j], p), 0);
    return { n: i + 1, theme: main?.title ?? "Explore", slots: s.map(({ time, title, cost }) => ({ time, title, cost })), meal: `Try local favourites near ${h.area}`,
      ...(path.length > 1 && { travel: { km: Math.round(dist), min: travelMin(dist) } }) };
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
