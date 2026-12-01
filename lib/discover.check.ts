// Self-check for ranking and planning: `npm test`.
import assert from "node:assert/strict";
import { DESTINATIONS, HOTELS, findDestination, findHotel, hotelsFor, seasonLabel } from "./data.ts";
import { DEFAULT_ANSWERS, rank } from "./discover.ts";
import { alternatives, generatePlan, hotelPoint, km } from "./ai.ts";
import { PLACES } from "./places.ts";
import { nextMonthStart } from "./trip.ts";
import { longWeekends } from "./holidays.ts";
import { packing } from "./weather.ts";
import { bookLinks } from "./book.ts";
import { existsSync } from "node:fs";

assert.ok(DESTINATIONS.length >= 24, "catalogue has at least 24 places");
assert.equal(new Set(DESTINATIONS.map((d) => d.id)).size, DESTINATIONS.length, "unique ids");

const dom = rank({ ...DEFAULT_ANSWERS, scope: "domestic", style: "relaxed", interests: ["beach", "food"], month: 12, days: 4 });
assert.ok(dom.matches.every((m) => m.d.country === "India"), "domestic from India stays in India");
assert.ok(dom.matches.length >= 6 && !dom.hint);
assert.equal(dom.matches[0].d.style, "relaxed");
console.log("domestic relaxed:", dom.matches.slice(0, 6).map((m) => m.d.name).join(", "));

const intl = rank({ ...DEFAULT_ANSWERS, scope: "international", style: "adventurous", interests: ["mountains", "adventure"], month: 10, days: 7 });
assert.ok(intl.matches.every((m) => m.d.country !== "India"), "international excludes India");
assert.ok(intl.matches[0].reasons.length > 0);
console.log("international adventure:", intl.matches.slice(0, 6).map((m) => m.d.name).join(", "));

const uae = rank({ ...DEFAULT_ANSWERS, country: "United Arab Emirates", scope: "domestic" });
assert.deepEqual(uae.matches.map((m) => m.d.id), ["dubai"], "domestic is relative to the departure country");
assert.match(uae.hint, /Open to both/);

const tight = rank({ ...DEFAULT_ANSWERS, scope: "international", budgetMax: 40000, days: 4 });
assert.ok(tight.matches.length < 6 && /budget/.test(tight.hint), "sparse results explain what to broaden");
assert.deepEqual(rank(DEFAULT_ANSWERS).matches.map((m) => m.d.id), rank(DEFAULT_ANSWERS).matches.map((m) => m.d.id), "deterministic");

for (const d of [...DESTINATIONS, findDestination("Lisbon")]) {
  const h = hotelsFor(d);
  assert.ok(h.length >= 3 && h.every((x) => x.rate > 0), `${d.name} has hotels`);
  const p = generatePlan(d, h[0], 50000, ["food"], 5, 3);
  const b = p.breakdown;
  assert.equal(b.stay + b.travel + b.food + b.local + b.activities + b.buffer, p.total, `${d.name} totals add up`);
  assert.equal(p.days.flatMap((x) => x.slots).reduce((s, x) => s + x.cost, 0), b.activities);
  assert.equal(p.over, Math.max(0, p.total - 50000));
  assert.equal(b.food, p.perDay.food * 5); assert.equal(b.local, p.perDay.local * 5);
}
assert.equal(generatePlan(DESTINATIONS[0], hotelsFor(DESTINATIONS[0])[0], 0, [], 3, 1).over, 0, "no budget → no over-budget flag");
assert.equal(seasonLabel(findDestination("Goa")), "Nov – Feb");
assert.equal(seasonLabel(findDestination("Manali")), "Dec – Mar, May – Jun");
assert.equal(seasonLabel(findDestination("Singapore")), "All year");

// Manali at a ₹30,000 cap (the reported case): keep Snowpeak and 5 days, trim flexible spend, fit.
const manali = findDestination("Manali"), [snow, , , hostel] = HOTELS.manali; // planner maths on the fixed sample rates
const loose = generatePlan(manali, snow, 0, ["food"], 5, 1);
assert.equal(loose.breakdown.stay, 4200 * 4, "solo pays the room rate × 4 nights, once");
const fit = generatePlan(manali, snow, 30000, ["food"], 5, 1);
console.log("Manali ₹30k:", fit.breakdown, "total", fit.total, "|", fit.adjustments.join("; "));
assert.equal(fit.over, 0); assert.ok(fit.total <= 30000 && fit.adjustments.length > 0);
assert.equal(fit.breakdown.stay, 16800, "hotel and length unchanged");
// ₹20,000 can't fit Snowpeak for 5 days: report it and offer options, never swap silently.
const over20 = generatePlan(manali, snow, 20000, ["food"], 5, 1);
assert.ok(over20.over > 0 && over20.breakdown.stay === 16800);
const alt = alternatives(manali, snow, 20000, ["food"], 5, 1, [snow, hostel]);
console.log("Manali ₹20k over by", over20.over, "→ hostel total", alt.hotels[0]?.plan.total, "| shorter", alt.shorter?.days, "days", alt.shorter?.plan.total);
assert.equal(alt.hotels[0].hotel.id, hostel.id); assert.equal(alt.hotels[0].plan.over, 0); assert.ok(alt.shorter && alt.shorter.days < 5);
console.log("ok");

// Maps: every catalogue place has checked coordinates, an arrival point, and only keys that match its data.
const near = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180)) * 111 < 800;
let pins = 0;
for (const d of DESTINATIONS) {
  const p = PLACES[d.id];
  assert.ok(p?.arrival, `${d.name} has an arrival point`);
  const stops = Object.entries(p.stops);
  assert.ok(stops.length > 0, `${d.name} has mapped stops`);
  for (const [t, pt] of stops) { assert.ok(d.activities.some((x) => x.title === t), `${d.name}: "${t}" is a real activity`); assert.ok(near(pt, p.arrival!), `${d.name}: ${t} is near the trip`); assert.match(pt.osm, /^(node|way|relation)\/\d+$/); }
  for (const a of Object.keys(p.areas)) assert.ok((HOTELS[d.id] ?? []).some((h) => h.area === a), `${d.name}: area ${a} has a sample hotel`);
  pins += stops.length;
  // Hotel photos: distinct within the deck, never the destination photo, and the file exists.
  const hs = hotelsFor(d), real = hs.filter((h) => h.placeId), photos = hs.map((h) => h.photo);
  // Real hotels: Google Place ID, no made-up rating, a tier estimate, short ids that fit trips.hotel.
  assert.ok(real.every((h) => /^[\w-]{20,}$/.test(h.placeId!) && h.rating === undefined && h.rate > 0 && h.id.length <= 8 && h.photoNote === "Representative photo"), `${d.name}: real hotel records`);
  assert.equal(new Set(hs.map((h) => h.placeId ?? h.id)).size, hs.length, `${d.name}: no duplicate property`);
  // Every deck (real hotels' fallbacks included): distinct local representative photos that exist, never the destination photo.
  assert.equal(new Set(photos).size, photos.length, `${d.name}: no repeated hotel photo`);
  assert.ok(photos.every((x) => x !== d.photo && existsSync(new URL(`../public${x}`, import.meta.url))), `${d.name}: hotel photos are hotel images`);
}
console.log(`maps: ${DESTINATIONS.length}/${DESTINATIONS.length} places mapped, ${pins} activity pins`);

// Rooms: up to 2 per room, so 3 travellers take 2 rooms and each pays a third of 2 rooms.
const three = generatePlan(manali, snow, 0, [], 4, 3);
assert.deepEqual([three.rooms, three.travellers], [2, 3]); assert.equal(three.breakdown.stay, Math.round((4200 * 3 * 2) / 3));
assert.equal(generatePlan(manali, snow, 0, [], 4, 2).breakdown.stay, 4200 * 3 / 2);
// Saved trips that point at a sample hotel replaced by real ones still resolve to it.
const kerala = findDestination("Kerala Backwaters");
assert.ok(hotelsFor(kerala).every((h) => h.placeId), "Kerala uses real hotels");
assert.equal(findHotel(kerala, "x1").name, "Kerala Backwaters Grand Hotel", "old saved hotel id still resolves");
console.log(`real hotels: ${DESTINATIONS.filter((d) => hotelsFor(d)[0].placeId).length} destinations`);
console.log("ok: maps, photos, rooms, real hotels");

// One area per day, across the catalogue: no day mixes checked stops more than 20 km apart (2 × the area radius),
// with or without a tight budget; arrival and departure days hold at most one activity; totals still add up.
for (const d of DESTINATIONS) for (const h of [hotelsFor(d)[0], ...(HOTELS[d.id] ?? []).slice(0, 1)]) for (const n of [3, 5, 7]) for (const budget of [0, 25000]) {
  const p = generatePlan(d, h, budget, [], n, 2), pts = PLACES[d.id].stops;
  for (const day of p.days) {
    const at = day.slots.map((s) => pts[s.title]).filter(Boolean);
    for (const a of at) for (const b of at) assert.ok(km(a, b) <= 20, `${d.name} day ${day.n}: ${km(a, b).toFixed(0)} km apart`);
  }
  for (const day of [p.days[0], p.days.at(-1)!]) assert.ok(day.slots.filter((s) => s.cost || pts[s.title] || d.activities.some((a) => a.title === s.title)).length <= 1, `${d.name}: light arrival/departure`);
  const b = p.breakdown; assert.equal(b.stay + b.travel + b.food + b.local + b.activities + b.buffer, p.total);
}
// Goa: Baga with the nearby north beaches; Panjim with Old Goa/Fontainhas on a separate day.
const goa = generatePlan(findDestination("Goa"), HOTELS.goa[0], 0, [], 5, 1), day = (t: string) => goa.days.find((x) => x.slots.some((s) => s.title === t))?.n;
assert.equal(day("Jet-ski & parasailing at Baga"), day("Silent-disco night at Anjuna"), "Baga + Anjuna together");
assert.equal(day("Old Goa churches & Fontainhas walk"), day("Fish-thali crawl in Panjim"), "Old Goa/Fontainhas + Panjim together");
assert.notEqual(day("Jet-ski & parasailing at Baga"), day("Fish-thali crawl in Panjim"), "north beaches and Panjim on different days");
console.log("ok: one area per day across", DESTINATIONS.length, "destinations");

// Surprise-me month → start date: next occurrence, local calendar date.
{
  const nov = new Date(2026, 10, 30);
  assert.equal(nextMonthStart(1, nov), "2027-01-01"); assert.equal(nextMonthStart(12, nov), "2026-12-01"); assert.equal(nextMonthStart(11, nov), "2027-11-01");
}

// Day 1: arrival point → named transfer (with estimate) → check-in → settle in; an outing only near the hotel and never
// back toward the arrival point. Departure day: check out → transfer → depart. Across the catalogue.
{
  const g = generatePlan(findDestination("Goa"), HOTELS.goa[0], 0, [], 5, 1), d1 = g.days[0].slots.map((s) => s.title);
  assert.match(d1[0], /^Arrive at Goa International Airport/); assert.match(d1[1], /^Transfer to Palm Cove Beach Resort · about \d+ km, roughly \d+ min \(estimate\)/);
  assert.match(d1[2], /^Check in or drop luggage at Palm Cove Beach Resort/); assert.equal(d1[3], "Settle in and relax");
  assert.deepEqual(g.days.at(-1)!.slots.slice(1).map((s) => s.title.split(" ·")[0]), ["Check out of Palm Cove Beach Resort", "Transfer to Goa International Airport (Dabolim)", "Depart from Goa International Airport (Dabolim)"]);
  for (const d of DESTINATIONS) for (const h of [hotelsFor(d)[0], ...(HOTELS[d.id] ?? []).slice(0, 1)]) {
    const p = generatePlan(d, h, 0, [], 5, 1), P = PLACES[d.id], hp = hotelPoint(d, h), ev = P.stops[p.days[0].slots[4].title];
    if (ev && hp && P.arrival) assert.ok(km(P.arrival, ev) >= km(P.arrival, hp) - 1, `${d.name}: day-1 outing doesn't double back toward the arrival point`);
    assert.equal(p.days[0].theme, "Arrival and settling in");
  }
  console.log("ok: arrival and departure days");
}

// Long weekends: weekends + holidays, at most one leave day; holidays on weekends don't count.
{
  const lw = longWeekends(new Date(2026, 11, 1), 20), at = (s: string) => lw.find((w) => w.start === s);
  assert.deepEqual(at("2026-12-25"), { start: "2026-12-25", end: "2026-12-27", days: 3, leave: [], names: ["Christmas"] });
  assert.deepEqual(at("2027-04-15"), { start: "2027-04-15", end: "2027-04-19", days: 5, leave: ["2027-04-16"], names: ["Ram Navami", "Mahavir Jayanti"] });
  assert.equal(at("2027-01-23")?.leave[0], "2027-01-25", "Tuesday holiday → take the Monday off");
  assert.ok(!lw.some((w) => w.names.includes("Gandhi Jayanti")), "a Saturday holiday adds no day");
  assert.ok(longWeekends(new Date(2027, 0, 1), 2).every((w) => w.start >= "2027-01-01"), "only upcoming");
  console.log("ok: long weekends");
}

// Packing list and booking links (offline: weather passed in).
{
  const goa = findDestination("Goa"), man = findDestination("Manali"), bali = findDestination("Bali");
  const cold = { kind: "typical" as const, days: [{ date: "2027-01-23", max: 9, min: -2, wet: true, rain: "5 mm rain", code: 73 }] };
  const m = packing(man, generatePlan(man, HOTELS.manali[0], 0, [], 4, 1), cold);
  assert.ok(m.some((x) => /Thermals/.test(x)) && m.some((x) => /snow/.test(x)) && m.some((x) => /Umbrella/.test(x)));
  assert.ok(packing(bali, generatePlan(bali, hotelsFor(bali)[0], 0, [], 4, 1), null).some((x) => /Passport/.test(x)), "abroad → passport");
  assert.ok(!packing(goa, generatePlan(goa, HOTELS.goa[0], 0, [], 4, 1), null).some((x) => /Passport/.test(x)));
  const l = bookLinks({ dest: goa, hotel: HOTELS.goa[0], start: "2027-01-23", days: 4, travellers: 3, rooms: 2, from: "Mumbai" });
  assert.match(l[0].href, /checkin=2027-01-23&checkout=2027-01-26/); assert.match(l[0].href, /group_adults=3&no_rooms=2/); assert.match(l[0].label, /Hotels in Candolim/, "sample hotel → area search");
  assert.match(decodeURIComponent(l[1].href), /Flights from Mumbai to Goa International Airport on 2027-01-23 through 2027-01-26/);
  assert.ok(!bookLinks({ dest: bali, hotel: hotelsFor(bali)[0], start: "", days: 4, travellers: 1, rooms: 1 }).some((x) => /Trains/.test(x.label)), "no trains abroad");
  assert.ok(!bookLinks({ dest: findDestination("Hampi"), hotel: hotelsFor(findDestination("Hampi"))[0], start: "", days: 3, travellers: 1, rooms: 1 }).some((x) => /Flights/.test(x.label)), "rail arrival → no flights link");
  console.log("ok: packing and booking links");
}
