// Self-check for ranking and planning: `npm test`.
import assert from "node:assert/strict";
import { DESTINATIONS, findDestination, hotelsFor, seasonLabel } from "./data.ts";
import { DEFAULT_ANSWERS, rank } from "./discover.ts";
import { alternatives, generatePlan } from "./ai.ts";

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
const manali = findDestination("Manali"), [snow, , , hostel] = hotelsFor(manali);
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
