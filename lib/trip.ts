"use client";
import { useCallback, useEffect, useState } from "react";
import type { Tag } from "./data";
import type { Answers } from "./discover";

export type Step = "invite" | "destination" | "hotel" | "budget" | "itinerary" | "share" | "recap";
export type Trip = {
  mode: "solo" | "group"; step: Step; name: string; start: string; days: number;
  members: string[]; budgets: Record<string, number>; // budgets stay in this browser only
  dest: string; hotel: string; prefs: Tag[];
  answers?: Answers | null; // discovery answers; empty → ask the questions
  liked?: string[]; // hotels liked in the last solo swipe session (for cheaper-hotel suggestions)
  matched?: boolean; // group: `hotel` was locked by the first hotel two members liked
};
const KEY = "wandrly-trip-v1"; // demo mode only

export const fresh = (mode: Trip["mode"]): Trip => ({
  mode, step: mode === "solo" ? "destination" : "invite", name: "", start: "", days: 4,
  members: ["You"], budgets: {}, dest: "", hotel: "", prefs: [],
});

export function useTrip(mode: Trip["mode"] | null) {
  const [trip, setTrip] = useState<Trip | null>(null);
  useEffect(() => {
    let saved: Trip | null = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { /* corrupt or blocked storage → start fresh */ }
    setTrip(saved && (!mode || saved.mode === mode) ? saved : mode ? fresh(mode) : null);
  }, [mode]);
  useEffect(() => {
    if (trip) try { localStorage.setItem(KEY, JSON.stringify(trip)); } catch { /* storage full/blocked: demo still works in memory */ }
  }, [trip]);
  const update = useCallback((p: Partial<Trip>) => setTrip((t) => (t ? { ...t, ...p } : t)), []);
  const reset = useCallback((m: Trip["mode"]) => setTrip(fresh(m)), []);
  return { trip, update, reset };
}

export const average = (t: Trip) => {
  const v = Object.values(t.budgets);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0;
};

export function dateRange(start: string, days: number) {
  if (!start) return "Dates TBD";
  const a = new Date(start + "T00:00"), b = new Date(a);
  b.setDate(a.getDate() + days - 1);
  const f = (d: Date, y = false) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(y && { year: "numeric" }) });
  return `${f(a)} – ${f(b, true)}`;
}

// First day of the next occurrence of month m (1–12), as a local YYYY-MM-DD (no Date→UTC conversion, so no day shift).
// This month's 1st has already passed, so choosing the current month means next year.
export const nextMonthStart = (m: number, now = new Date()) => `${now.getFullYear() + (m <= now.getMonth() + 1 ? 1 : 0)}-${String(m).padStart(2, "0")}-01`;
