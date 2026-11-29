import { Tag, TAGS, findDestination, hotelsFor, inr } from "./data";
import { generatePlan } from "./ai";

// Only trip inputs + the GROUP AVERAGE budget (0 = not shared yet) go in the link. Individual budgets and member names never do.
export type Shared = { n: string; d: string; h: string; p: Tag[]; k: number; b: number; m: number; s: string };

export const encode = (s: Shared) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, "-").replace(/\//g, "_");

export function decode(code: string | null): Shared | null {
  try {
    if (!code) return null;
    const s = JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/")))));
    if (typeof s.d !== "string" || typeof s.h !== "string" || !Number.isFinite(s.k) || !Number.isFinite(s.b)) return null;
    return {
      n: String(s.n ?? "").slice(0, 60), d: s.d.slice(0, 40), h: s.h.slice(0, 8),
      p: Array.isArray(s.p) ? s.p.filter((t: Tag) => TAGS.includes(t)) : [],
      k: Math.min(14, Math.max(2, Math.round(s.k))), b: Math.max(0, Math.round(s.b)),
      m: Math.min(12, Math.max(1, Math.round(s.m ?? 1))), s: String(s.s ?? "").slice(0, 10),
    };
  } catch {
    return null;
  }
}

export function resolve(s: Shared) {
  const dest = findDestination(s.d);
  const hotels = hotelsFor(dest);
  const hotel = hotels.find((h) => h.id === s.h) ?? hotels[0];
  return { dest, hotel, plan: generatePlan(dest, hotel, s.b, s.p, s.k, s.m) };
}

export const fmtDate = (iso: string) => (iso ? new Date(iso + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Dates TBD");

export function summaryText(s: Shared, url: string) {
  const { dest, hotel, plan } = resolve(s);
  return `${s.n || "Our trip"}: ${dest.name}, ${s.k} days (${fmtDate(s.s)}). Stay: ${hotel.name}. About ${inr(plan.total)} per person${plan.over ? " (over budget!)" : ""}. Plan: ${url}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement("textarea"); // fallback for insecure origins
    t.value = text; document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}
