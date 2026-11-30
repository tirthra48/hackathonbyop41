"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { alternatives, generatePlan, type Plan } from "@/lib/ai";
import { Destination, Hotel, TAGS, Tag, findDestination, hotelsFor, inr } from "@/lib/data";
import { PLACES } from "@/lib/places";
import { average } from "@/lib/trip";
import dynamic from "next/dynamic";
import type { MapStop } from "./TripMap";
import { Btn } from "../fx";
import { Waiting } from "./Discover";
import { Heading, StepProps, soloCap } from "./steps";

export const TripMap = dynamic(() => import("./TripMap"), { ssr: false, loading: () => <div className="h-80 rounded-xl bg-cream/5 lg:h-[28rem]" /> });

const PARTS = [["stay", "Stay", "#2f4a3a"], ["travel", "Return travel", "#6f8f7a"], ["food", "Meals", "#a4522c"], ["local", "Local transport", "#b8a27a"], ["activities", "Activities", "#c99a5b"], ["buffer", "Buffer (10% of daily spend)", "#9aa39c"]] as const;

// Pins only for stops with checked coordinates (lib/places.ts); the rest stay in the list without one.
export function mapStops(plan: Plan, dest: Destination, hotel: Hotel) {
  const places = PLACES[dest.id], area = places?.areas[hotel.area];
  const stops: MapStop[] = [];
  plan.days.forEach((d) => d.slots.forEach((x, i) => { const p = places?.stops[x.title]; if (p) stops.push({ key: `slot-${d.n}-${i}`, n: stops.length + 1, day: d.n, title: x.title, place: p.place, lat: p.lat, lng: p.lng }); }));
  return { stops, mapHotel: area && { name: hotel.name, place: area.place, lat: area.lat, lng: area.lng } };
}

export function CostBreakdown({ plan, hotel }: { plan: Plan; hotel: Hotel }) {
  const b = plan.breakdown, days = plan.days.length;
  const note: Record<string, string> = {
    stay: `${inr(plan.rate)} × ${plan.nights} nights${plan.share > 1 ? " ÷ 2 (twin share)" : ""}`,
    food: `${inr(plan.perDay.food)} × ${days} days`, local: `${inr(plan.perDay.local)} × ${days} days`,
  };
  return (
    <section aria-label="Cost breakdown" className="glass rounded-2xl p-6">
      <h3 className="font-serif text-2xl">Cost per person (estimate)</h3>
      <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-cream/10" aria-hidden>
        {PARTS.map(([k, , c]) => <motion.span key={k} initial={{ width: 0 }} animate={{ width: `${(b[k] / plan.total) * 100}%` }} transition={{ duration: 0.8 }} style={{ background: c }} />)}
      </div>
      <ul className="mt-4 space-y-2">
        {PARTS.map(([k, l, c]) => <li key={k} className="flex justify-between gap-4"><span><span className="mr-2 inline-block size-3 rounded-full" style={{ background: c }} />{l}{note[k] && <span className="text-sm text-muted"> · {note[k]}</span>}</span><span className="tabular-nums">{inr(b[k])}</span></li>)}
        <li className="flex justify-between gap-4 border-t border-cream/20 pt-2 font-bold"><span>Total</span><span className="tabular-nums">{inr(plan.total)}</span></li>
      </ul>
      <p className="mt-2 text-xs text-muted">{hotel.name} at {inr(hotel.rate)}/night. Sample prices; not live rates or availability.</p>
    </section>
  );
}

export function DayCard({ d, dest, pinOf, active = "", selected = false, onShow }: { d: Plan["days"][number]; dest: Destination; pinOf: (key: string) => number | undefined; active?: string; selected?: boolean; onShow?: () => void }) {
  return (
    <li className={`glass rounded-2xl p-6 ${selected ? "ring-2 ring-sun/50" : ""}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif text-2xl"><span className="text-sun">Day {d.n}</span> · {d.theme}</h3>
        {onShow && <button type="button" onClick={onShow} className="no-print text-sm text-muted underline">Show on map</button>}
      </div>
      <ul className="mt-3 space-y-2">
        {d.slots.map((x, i) => { const key = `slot-${d.n}-${i}`, n = pinOf(key); return (
          <li key={key} id={key} className={`flex justify-between gap-4 rounded-lg ${active === key ? "bg-sun/10 outline outline-2 outline-sun/40" : ""}`}>
            <span>{n && <span className="trip-pin mr-2 align-middle" style={{ display: "inline-grid", width: 22, height: 22, fontSize: 11 }} aria-label={`Map pin ${n}`}>{n}</span>}<b className="text-gold">{x.time}</b> — {x.title}{x.suggested && <span className="ml-2 rounded-full bg-sun/10 px-2 py-0.5 align-middle text-xs text-sun" title="Free idea suggested by Claude">Suggested</span>}</span>
            <span className="shrink-0 tabular-nums text-muted">{x.cost ? inr(x.cost) : "Free"}</span>
          </li>); })}
      </ul>
      <p className="mt-3 text-sm text-muted">🍽 {d.meal} ({dest.name})</p>
    </li>
  );
}

// Read-only plan view: used in the app and on the shared/print page. All amounts are per-person estimates.
export function ItineraryView({ plan, dest, hotel, budgetLabel = "budget" }: { plan: Plan; dest: Destination; hotel: Hotel; budgetLabel?: string }) {
  const b = plan.breakdown, adj = plan.adjustments ?? [];
  const [day, setDay] = useState(0); // 0 = all days on the map
  const [active, setActive] = useState("");
  const [mapOpen, setMapOpen] = useState(false);
  const { stops, mapHotel } = mapStops(plan, dest, hotel);
  const pinOf = (key: string) => stops.find((x) => x.key === key)?.n;
  const hasMap = stops.length > 0 || !!mapHotel;
  const open = (x: MapStop) => { setDay(x.day); setActive(x.key); document.getElementById(x.key)?.scrollIntoView({ behavior: "smooth", block: "center" }); };
  return (
    <div className="space-y-8">
      {!plan.budget ? (
        <p role="status" className="rounded-xl border border-cream/20 p-4">Budget check appears once the group average is shared (3 budgets in).</p>
      ) : plan.over > 0 ? (
        <div role="alert" className="rounded-xl border border-rose/50 bg-rose/10 p-4 text-rose">
          <p className="font-semibold">Over your {budgetLabel} by {inr(plan.over)} ({inr(plan.total)} vs {inr(plan.budget)}), even after trimming flexible costs.</p>
          <p className="mt-1 text-sm">Stay + return travel alone come to {inr(b.stay + b.travel)}{b.stay + b.travel > plan.budget ? `, which is already above ${inr(plan.budget)}` : ""}.</p>
        </div>
      ) : (
        <p role="status" className="rounded-xl border border-forest/40 bg-forest/10 p-4 font-semibold text-forest">✓ Within your {budgetLabel}: {inr(plan.total)} of {inr(plan.budget)}, {inr(plan.budget - plan.total)} to spare.</p>
      )}
      {adj.length > 0 && (
        <section aria-label="Savings applied" className="rounded-xl border border-cream/15 p-4 text-sm">
          <p className="font-semibold">To fit the budget, without changing your hotel or dates:</p>
          <ul className="mt-1 list-disc pl-5">{adj.map((a) => <li key={a}>{a}</li>)}</ul>
        </section>
      )}
      <CostBreakdown plan={plan} hotel={hotel} />
      <div className={hasMap ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]" : ""}>
        {hasMap && (
          <aside aria-label="Trip map" className="no-print lg:sticky lg:top-4 lg:order-2 lg:self-start">
            <button type="button" aria-expanded={mapOpen} onClick={() => setMapOpen((o) => !o)} className="w-full rounded-xl border border-cream/25 px-4 py-3 text-left font-semibold lg:hidden">{mapOpen ? "Hide map ▲" : "View map ▼"}</button>
            <div className={`${mapOpen ? "mt-3" : "hidden"} space-y-3 lg:mt-0 lg:block`}>
              <h3 className="hidden font-serif text-2xl lg:block">Trip map</h3>
              <div role="group" aria-label="Show on map" className="flex flex-wrap gap-2">
                {[0, ...plan.days.map((d) => d.n)].map((n) => (
                  <button key={n} type="button" aria-pressed={day === n} onClick={() => setDay(n)} className={`rounded-full border px-3 py-1 text-sm ${day === n ? "btn-sun border-transparent" : "border-cream/25"}`}>{n ? `Day ${n}` : "All days"}</button>
                ))}
              </div>
              <TripMap hotel={mapHotel} stops={stops} day={day} onPick={open} />
              <p className="text-xs text-muted"><span className="font-semibold text-forest">H</span> hotel area (approximate; sample hotel) · numbered pins follow the itinerary{day ? ` · dashed line = Stop order for Day ${day}, not driving directions` : ""}. Stops without checked coordinates have no pin.</p>
            </div>
          </aside>
        )}
        <ol className="space-y-4">
          {plan.days.map((d) => <DayCard key={d.n} {...{ d, dest, pinOf, active }} selected={day === d.n} onShow={hasMap ? () => { setDay(d.n); setMapOpen(true); } : undefined} />)}
        </ol>
      </div>
    </div>
  );
}

export default function Itinerary({ trip, update, go, remote }: StepProps) {
  const saved = remote?.view.trip.itinerary;
  const host = !remote || remote.view.isHost;
  const solo = trip.mode === "solo";
  const [phase, setPhase] = useState<"form" | "loading" | "done">(saved ? "done" : "form");
  const [m, setM] = useState(0);
  const [edit, setEdit] = useState("");
  const dest = findDestination(trip.dest), hotels = hotelsFor(dest);
  const hotel = hotels.find((h) => h.id === trip.hotel) ?? hotels[0];
  const budget = solo ? soloCap(trip, remote) : remote ? remote.view.budget.average ?? 0 : average(trip);
  const local = generatePlan(dest, hotel, budget, trip.prefs, trip.days, trip.members.length);
  const plan = remote ? saved : local; // connected: generated and saved by the API
  const regenerate = () => { setM(0); setPhase("loading"); };

  useEffect(() => {
    if (phase !== "loading") return;
    const t = setInterval(() => setM((x) => x + 1), 650);
    // Generate after the short sequence, so any debounced edits (days, hotel, budget) have reached the API first.
    new Promise((r) => setTimeout(r, 4 * 650)).then(() => remote?.generate()).then(() => setPhase("done"));
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  const shown = saved && phase === "form" ? "done" : phase; // a member sees the host's plan as soon as it's saved
  const toggle = (t: Tag) => update({ prefs: trip.prefs.includes(t) ? trip.prefs.filter((x) => x !== t) : [...trip.prefs, t] });
  const msgs = [solo ? "Reading your picks…" : "Reading your group’s votes…", "Matching activities to your interests…", "Fitting the budget…", "Writing day-by-day plans…"];

  const n = Number(edit), editOk = Number.isInteger(n) && n >= 1000 && n <= 10000000;
  const saveCap = () => { if (remote) remote.setBudget(n); else update({ budgets: { ...trip.budgets, You: n } }); setEdit(""); if (remote && shown === "done") regenerate(); };
  // Suggestions when the plan can't fit: cheaper hotels you liked, or a shorter stay. Applied only on click.
  const likedIds = remote ? Object.keys(remote.view.myVotes.hotel).filter((id) => remote.view.myVotes.hotel[id]) : trip.liked ?? [];
  const alt = plan && plan.over > 0 && host ? alternatives(dest, hotel, budget, trip.prefs, trip.days, trip.members.length, hotels.filter((h) => likedIds.includes(h.id))) : null;
  const apply = (p: { hotel?: string; days?: number }) => { update(p); if (remote) regenerate(); };

  return (
    <section>
      <Heading kicker="Step · Itinerary" title={`${dest.name}, your way`} sub={`${hotel.name} · ${trip.days} days`} />
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-center gap-3 text-center">
        {solo ? (edit !== "" ? (
          <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (editOk) saveCap(); }}>
            <label className="text-sm">Your budget (₹ per person) <input autoFocus type="number" inputMode="numeric" min={1000} step={500} value={edit} onChange={(e) => setEdit(e.target.value)} className="ml-1 w-32 rounded-lg border border-cream/20 bg-panel px-2 py-1.5" /></label>
            <Btn type="submit" disabled={!editOk} className="!px-4 !py-1.5 text-sm">Save</Btn>
            <button type="button" onClick={() => setEdit("")} className="text-sm underline">Cancel</button>
          </form>
        ) : (
          <p>Your budget: <b>{budget ? inr(budget) : "not set"}</b> per person · <button className="underline" onClick={() => setEdit(String(budget || ""))}>Edit</button></p>
        )) : <p>{budget ? <>Group average budget: <b>{inr(budget)}</b> per person</> : "Group budget not shared yet"}</p>}
      </div>
      {shown === "loading" ? (
        <div role="status" aria-live="polite" className="mx-auto max-w-md py-16 text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }} className="mx-auto size-14 rounded-full border-4 border-cream/15 border-t-forest" />
          <p className="mt-6 font-serif text-2xl">{msgs[Math.min(m, msgs.length - 1)]}</p>
        </div>
      ) : (
        <>
          <fieldset disabled={!host} className="glass mx-auto mb-8 grid max-w-3xl gap-5 rounded-2xl p-6 sm:grid-cols-3">
            <label className="block text-sm">Days
              <select value={trip.days} onChange={(e) => { update({ days: Number(e.target.value) }); }} className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-3 py-3">{Array.from({ length: 13 }, (_, i) => <option key={i}>{i + 2}</option>)}</select></label>
            <label className="block text-sm">Start date
              <input type="date" value={trip.start} onChange={(e) => update({ start: e.target.value })} className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-3 py-3" /></label>
            <label className="block text-sm">Trip name
              <input value={trip.name} maxLength={60} onChange={(e) => update({ name: e.target.value })} placeholder={`Trip to ${dest.name}`} className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-3 py-3" /></label>
            <fieldset className="sm:col-span-3"><legend className="mb-2 text-sm">Preferences</legend>
              <div className="flex flex-wrap gap-2">{TAGS.map((t) => <button key={t} type="button" aria-pressed={trip.prefs.includes(t)} onClick={() => toggle(t)} className={`rounded-full border px-4 py-1.5 text-sm capitalize ${trip.prefs.includes(t) ? "btn-sun border-transparent" : "border-cream/25"}`}>{t}</button>)}</div></fieldset>
            <div className="sm:col-span-3">{host ? <Btn onClick={regenerate}>{shown === "done" ? "Regenerate itinerary" : "Generate itinerary"}</Btn> : <span className="text-sm text-muted">Only the host can change these.</span>}</div>
          </fieldset>
          {shown === "done" && !plan && <Waiting text={remote?.error?.text ?? "The host hasn't generated the itinerary yet."} />}
          {shown !== "done" && !host && <Waiting text="The host hasn't generated the itinerary yet. It will appear here." />}
          {shown === "done" && plan && (
            <div className="mx-auto max-w-5xl">
              {alt && (
                <section aria-label="Ways to fit the budget" className="mb-6 rounded-xl border border-cream/20 p-4">
                  <p className="font-semibold">Options to fit {inr(budget)}: nothing changes until you choose.</p>
                  <ul className="mt-3 space-y-2">
                    {alt.hotels.map(({ hotel: h, plan: p }) => (
                      <li key={h.id} className="flex flex-wrap items-center justify-between gap-2">
                        <span>Switch to <b>{h.name}</b> ({inr(h.rate)}/night, a hotel you liked): est. {inr(p.total)} {p.over ? `· still over by ${inr(p.over)}` : "· fits"}</span>
                        <Btn kind="ghost" className="!px-4 !py-1.5 text-sm" onClick={() => apply({ hotel: h.id })}>Use {h.name}</Btn>
                      </li>
                    ))}
                    {alt.shorter && (
                      <li className="flex flex-wrap items-center justify-between gap-2">
                        <span>Shorten to <b>{alt.shorter.days} days</b> at {hotel.name}: est. {inr(alt.shorter.plan.total)} · fits</span>
                        <Btn kind="ghost" className="!px-4 !py-1.5 text-sm" onClick={() => apply({ days: alt.shorter!.days })}>Use {alt.shorter.days} days</Btn>
                      </li>
                    )}
                    {!alt.hotels.length && !alt.shorter && <li className="text-sm">No cheaper liked hotel or shorter stay fits. Raise your budget or <button className="underline" onClick={() => go("hotel")}>look at other hotels</button>.</li>}
                    {!alt.hotels.length && alt.shorter && <li className="text-sm text-muted">No cheaper hotel among the ones you liked. <button className="underline" onClick={() => go("hotel")}>Review hotels</button></li>}
                  </ul>
                </section>
              )}
              <ItineraryView plan={plan} dest={dest} hotel={hotel} budgetLabel={solo ? "budget" : "group average budget"} />
              <div className="mt-8 text-center">{host && <Btn onClick={() => go("share")}>Share this plan</Btn>}</div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
