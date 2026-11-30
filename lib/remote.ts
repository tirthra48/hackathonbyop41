"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import type { Plan } from "./ai";
import type { Tag } from "./data";
import type { Answers } from "./discover";
import type { Step, Trip } from "./trip";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// Connected mode only when Supabase is configured; otherwise the app runs as a labelled local demo.
export const supabase = url && key ? createClient(url, key) : null;
export const CONNECTED = !!supabase;

export type View = {
  trip: { id: string; mode: Trip["mode"]; name: string; invite_code: string; step: Step; answers: Answers | null; prefs: Tag[]; dest: string; hotel: string; hotel_matched_at: string | null; days: number; start_date: string | null; itinerary: Plan | null };
  isHost: boolean;
  members: { id: string; name: string; isHost: boolean; isMe: boolean }[];
  likes: Record<"destination" | "hotel", Record<string, number>>;
  myVotes: Record<"destination" | "hotel", Record<string, boolean>>;
  budget: { mine: number | null; submitted: number; average: number | null; needed: number };
};

export class ApiError extends Error { status: number; constructor(status: number, m: string) { super(m); this.status = status; } }

// Calls the Node API (proxied under /api by next.config) with the member's access token.
export async function api<T = View>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await supabase!.auth.getSession();
  const r = await fetch(path, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, j.error ?? `Request failed (${r.status}). Is the API running?`);
  return j as T;
}
const msg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

export function useSession() {
  const [s, setS] = useState<Session | null | undefined>(undefined); // undefined = still loading
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setS(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setS(session));
    return () => data.subscription.unsubscribe();
  }, []);
  return s;
}

export const toTrip = (v: View): Trip => ({
  mode: v.trip.mode, step: v.trip.step, name: v.trip.name, start: v.trip.start_date ?? "", days: v.trip.days,
  members: v.members.map((m) => (m.isMe ? "You" : m.name)), budgets: {}, dest: v.trip.dest, hotel: v.trip.hotel, matched: !!v.trip.hotel_matched_at, prefs: v.trip.prefs, answers: v.trip.answers,
});

// Polls the shared trip every 3 s. Local edits are applied at once and sent (debounced) to the API.
export function useRemoteTrip(id: string) {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<{ status: number; text: string } | null>(null);
  const pending = useRef<Record<string, unknown>>({});
  const busy = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Bumped on every local edit. A response to a request sent before the latest edit is stale (e.g. a background
  // refresh that read the old step) and is dropped, so a forward step never bounces back.
  const gen = useRef(0);
  const [saving, setSaving] = useState(false); // a step change is on its way to the API
  const current = (g: number) => g === gen.current && !Object.keys(pending.current).length;

  const gone = useRef(false); // 404: the trip is gone or this account isn't a member, so stop polling
  // true when the request succeeded (its response may still be dropped as stale).
  const run = useCallback(async (path: string, init?: RequestInit) => {
    busy.current++;
    const g = gen.current;
    try { const v = await api(path, init); if (current(g)) setView(v); setError(null); return true; }
    catch (e) { const status = e instanceof ApiError ? e.status : 0; if (status === 404) gone.current = true; setError({ status, text: msg(e) }); return false; }
    finally { busy.current--; if (current(g)) setSaving(false); }
  }, []);
  const poll = useCallback(() => { if (!gone.current && !busy.current && !Object.keys(pending.current).length) run(`/api/trips/${id}`); }, [id, run]);
  // Send debounced edits now, so a generated plan uses the latest dates, days, name and preferences.
  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const b = pending.current;
    if (!Object.keys(b).length) return true;
    pending.current = {};
    return run(`/api/trips/${id}`, { method: "PATCH", body: JSON.stringify(b) });
  }, [id, run]);
  useEffect(() => { poll(); const t = setInterval(poll, 3000); return () => clearInterval(t); }, [poll]);

  const update = useCallback((p: Partial<Trip>) => {
    const body: Record<string, unknown> = {};
    for (const k of ["name", "step", "days", "start", "prefs", "answers", "dest", "hotel"] as const) if (k in p) body[k] = p[k];
    gen.current++;
    if ("step" in body) setSaving(true);
    setView((v) => v && { ...v, trip: { ...v.trip, ...body, ...("start" in body && { start_date: (body.start as string) || null }), ...("dest" in body && { hotel: "", hotel_matched_at: null, itinerary: null }) } });
    pending.current = { ...pending.current, ...body };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { const b = pending.current; pending.current = {}; run(`/api/trips/${id}`, { method: "PATCH", body: JSON.stringify(b) }); }, 400);
  }, [id, run]);

  return {
    view, error, update, saving,
    vote: (kind: "destination" | "hotel", option: string, liked: boolean) => run(`/api/trips/${id}/votes`, { method: "PUT", body: JSON.stringify({ kind, option, liked }) }),
    setBudget: (amount: number) => run(`/api/trips/${id}/budget`, { method: "PUT", body: JSON.stringify({ amount }) }),
    generate: async () => (await flush()) && run(`/api/trips/${id}/itinerary`, { method: "POST" }), // true when a new plan was saved
  };
}
export type Remote = ReturnType<typeof useRemoteTrip> & { view: View };
