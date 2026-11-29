import type { Destination, Style, Tag } from "./data.ts";
import { DESTINATIONS, estimate, inr, monthName } from "./data.ts";

export type Scope = "domestic" | "international" | "both";
// month 0 = flexible; budgetMax 0 = no limit. Costs in the catalogue assume departure from India.
export type Answers = { country: string; city: string; scope: Scope; style: Style; interests: Tag[]; month: number; days: number; budgetMin: number; budgetMax: number };
export const DEFAULT_ANSWERS: Answers = { country: "India", city: "Mumbai", scope: "both", style: "mix", interests: [], month: 0, days: 5, budgetMin: 0, budgetMax: 0 };
export type Match = { d: Destination; score: number; cost: number; reasons: string[] };

// Domestic means "same country as the departure", whatever that country is.
const inScope = (d: Destination, a: Answers) => a.scope === "both" || (d.country.toLowerCase() === a.country.trim().toLowerCase()) === (a.scope === "domestic");
const affordable = (d: Destination, a: Answers) => !a.budgetMax || estimate(d, a.days) <= a.budgetMax * 1.1;
const filter = (a: Answers, list: Destination[]) => list.filter((d) => inScope(d, a) && affordable(d, a));
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0]);

function score(d: Destination, a: Answers): Match {
  const cost = estimate(d, a.days), reasons: string[] = [];
  let s = 0;
  if (d.style === a.style) { s += 3; reasons.push(a.style === "mix" ? "Balances downtime with adventure" : a.style === "relaxed" ? "Suits a relaxed pace" : "Built for adventure"); }
  else if (d.style === "mix" || a.style === "mix") s += 1.5;
  const shared = a.interests.filter((t) => d.tags.includes(t));
  s += shared.length * 2;
  if (shared.length) reasons.push(`Good for ${list(shared)}`);
  if (a.month) {
    if (d.months.includes(a.month)) { s += 3; reasons.push(`Good season in ${monthName(a.month)}`); } else s -= 3;
  }
  if (a.days >= d.days[0] && a.days <= d.days[1]) { s += 2; reasons.push(`${a.days} days is a good length here`); }
  else s -= Math.abs(a.days - (a.days < d.days[0] ? d.days[0] : d.days[1])) * 0.75;
  if (a.budgetMax) {
    if (cost <= a.budgetMax) { s += 2; reasons.push(`About ${inr(cost)}, within your budget`); } else s -= 1;
  }
  if (a.budgetMin && cost >= a.budgetMin) s += 0.5;
  return { d, score: s, cost, reasons };
}

// Deterministic: same answers → same order (ties broken by name).
export function rank(a: Answers, all = DESTINATIONS) {
  const matches = filter(a, all).map((d) => score(d, a)).sort((x, y) => y.score - x.score || x.d.name.localeCompare(y.d.name));
  return { matches, hint: matches.length < 6 ? broaden(a, all, matches.length) : "" };
}

// For sparse results, say which single change would show more places.
function broaden(a: Answers, all: Destination[], n: number) {
  const tries: [string, Answers][] = [];
  if (a.scope !== "both") tries.push(["choose “Open to both”", { ...a, scope: "both" }]);
  if (a.budgetMax) tries.push(["raise or remove your budget", { ...a, budgetMax: 0 }]);
  const better = tries.map(([label, b]) => [label, filter(b, all).length] as const).filter(([, c]) => c > n);
  const head = n ? `Only ${n} ${n === 1 ? "place fits" : "places fit"} your answers.` : "Nothing fits your answers yet.";
  return better.length ? `${head} To see more, ${better.map(([l, c]) => `${l} (${c} places)`).join(" or ")}.` : `${head} Try another travel style or fewer interests.`;
}
