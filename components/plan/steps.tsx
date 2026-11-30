"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { generatePlan, occupancy, simVote } from "@/lib/ai";
import { MEMBERS, findDestination, findHotel, hotelsFor, inr, type Destination, type Hotel as HotelT } from "@/lib/data";
import type { Remote } from "@/lib/remote";
import { copyText } from "@/lib/share";
import { Trip, Step, average } from "@/lib/trip";
import { Btn } from "../fx";
import { Waiting } from "./Discover";
import SwipeDeck, { Photo, PlaceLine } from "./SwipeDeck";

export type StepProps = { trip: Trip; update: (p: Partial<Trip>) => void; go: (s: Step) => void; remote?: Remote };

export const Heading = ({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) => (
  <div className="mb-8 text-center">
    <p className="text-sm font-semibold uppercase tracking-widest text-sun">{kicker}</p>
    <h2 className="mt-2 font-serif text-4xl sm:text-5xl">{title}</h2>
    {sub && <p className="mx-auto mt-3 max-w-xl text-muted">{sub}</p>}
  </div>
);

export function Invite({ trip, update, go, remote }: StepProps) {
  const [copied, setCopied] = useState("");
  const url = remote ? `${location.origin}/plan?invite=${remote.view.trip.invite_code}` : `${location.origin}/plan?mode=group&invite=DEMO41`;
  const full = trip.members.length >= MEMBERS.length + 1;
  const host = !remote || remote.view.isHost;
  // Demo mode only: mock friends join one by one.
  useEffect(() => {
    if (remote || full) return;
    const t = setTimeout(() => update({ members: [...trip.members, MEMBERS[trip.members.length - 1]] }), 1300);
    return () => clearTimeout(t);
  }, [remote, full, trip.members, update]);
  return (
    <section>
      <Heading kicker="Step 1 · Invite" title="Gather your people" sub={remote ? "Send this link. Friends sign in on their own phone and join this trip." : "Demo mode: this link is not real. Watch the sample friends join."} />
      <div className="mx-auto max-w-xl space-y-6">
        <label className="block"><span className="text-sm text-muted">Trip name</span>
          <input value={trip.name} disabled={!host} onChange={(e) => update({ name: e.target.value.slice(0, 60) })} placeholder="e.g. Sunset Squad 2026" className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-4 py-3" />
        </label>
        <div className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
          <input readOnly aria-label="Invite link" value={url} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-2 text-sm" />
          <Btn kind="glass" onClick={async () => { setCopied((await copyText(url)) ? "Invite link copied!" : "Couldn't copy — select the link and copy it manually."); }}>Copy invite</Btn>
          {remote && <Btn kind="glass" href={`https://wa.me/?text=${encodeURIComponent(`Join our trip on Wandrly: ${url}`)}`}>WhatsApp</Btn>}
        </div>
        <p role="status" aria-live="polite" className="min-h-5 text-center text-sm text-gold">{copied}</p>
        <ul className="flex flex-wrap justify-center gap-4" aria-label="Members">
          <AnimatePresence>
            {(remote ? remote.view.members.map((m) => (m.isMe ? "You" : m.name) + (m.isHost ? " (host)" : "")) : trip.members).map((m) => (
              <motion.li key={m} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-forest font-serif text-2xl text-ink">{m[0]}</span>
                <span className="mt-1 block text-sm">{m}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p role="status" aria-live="polite" className="text-center text-sm text-muted">{remote ? `${trip.members.length} joined · updates automatically` : full ? `${trip.members.length} travellers joined.` : "Waiting for friends to join…"}</p>
        <div className="text-center">{host ? <Btn disabled={trip.members.length < 2} onClick={() => go("destination")}>Continue to destinations</Btn> : <Waiting text="You're in! The host will move the group to destinations." />}</div>
      </div>
    </section>
  );
}

// Real hotels get a tier-based planning estimate; sample hotels a made-up sample rate. Neither is a quote.
const rateLabel = (h: HotelT) => (h.placeId ? "Planning estimate / room-night" : "Sample rate / night (est.)");

// Solo budget cap: from discovery or the budget step. 0 = not set yet.
export const soloCap = (trip: Trip, remote?: Remote) => (remote ? remote.view.budget.mine : trip.budgets.You) ?? 0;

export function Hotel({ trip, update, go, remote }: StepProps) {
  const dest = findDestination(trip.dest), hotels = hotelsFor(dest);
  const solo = trip.mode === "solo", cap = solo ? soloCap(trip, remote) : 0;
  const nights = Math.max(1, trip.days - 1), { rooms, people } = occupancy(trip.members.length);
  const perPerson = (h: HotelT) => inr((h.rate * nights * rooms) / people);
  const match = !solo && trip.matched && trip.hotel ? findHotel(dest, trip.hotel) : undefined;
  const isReal = hotels.some((h) => h.placeId);
  // Demo mode: the sample members' likes are simulated, so a match is checked here as you swipe.
  const demoVote = (id: string, like: boolean) => {
    if (remote || solo) return;
    if ((like ? 1 : 0) + trip.members.filter((m) => m !== "You" && simVote(m, id)).length >= 2) update({ hotel: id, matched: true });
  };
  if (match) return <Match hotel={match} nights={nights} perPerson={perPerson(match)} onContinue={() => go("budget")} />;
  // Solo with a cap goes straight to the itinerary: the budget was already given in discovery.
  const choose = (id: string, liked: string[] = []) => update({ hotel: id, liked, step: solo && cap ? "itinerary" : "budget" });
  return (
    <section>
      <Heading kicker="Step · Hotel" title={`Where to stay in ${dest.name}`} sub={`${isReal ? "Real hotels from Google Maps. Prices are planning estimates for each hotel's tier, not its rates or availability." : "Sample hotels with estimated prices, not live listings or availability."} ${trip.days} days = ${nights} ${nights === 1 ? "night" : "nights"}${cap ? ` · your cap ${inr(cap)}` : ""}.`} />
      <SwipeDeck noun="hotel" members={trip.members} onPick={(id) => choose(id)} onVote={demoVote}
        votes={remote && { likes: remote.view.likes.hotel, mine: remote.view.myVotes.hotel, vote: (id, like) => remote.vote("hotel", id, like), canPick: remote.view.isHost }}
        result={solo ? (liked, restart) => <Shortlist hotels={hotels.filter((h) => liked.includes(h.id))} {...{ dest, trip, cap, nights, restart }} onChoose={(id) => choose(id, liked)} /> : undefined}
        cards={hotels.map((h) => ({ id: h.id, title: h.name, photo: h.photo, photoNote: h.photoNote, placeId: h.placeId, badge: h.rating ? `★ ${h.rating}` : undefined, chips: h.perks,
          details: [[rateLabel(h), inr(h.rate)], [`Your share, ${nights} nights (est.)`, perPerson(h)], ["Area", h.area], ...(h.rating ? [["Rating", `★ ${h.rating} / 5`] as [string, string]] : [])] }))} />
      <p className="mx-auto mt-6 max-w-md text-center text-xs text-muted">{isReal ? `Planning estimate for one room per night at each hotel's tier (${hotels.map((h) => h.tier).filter((x, i, a) => a.indexOf(x) === i).join(", ")}), not a quote.` : "Sample nightly rates for one room."} Your share = rate × nights × {rooms} {rooms === 1 ? "room" : "rooms"} ÷ {people} {people === 1 ? "traveller" : "travellers"} (up to 2 per room).</p>
    </section>
  );
}

// Group: the first hotel two members liked. Locked for everyone; only changing the destination clears it.
function Match({ hotel: h, nights, perPerson, onContinue }: { hotel: HotelT; nights: number; perPerson: string; onContinue: () => void }) {
  return (
    <section className="mx-auto max-w-xl">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 16 }} className="overflow-hidden rounded-2xl border border-cream/15 bg-panel">
        <Photo src={h.photo} note={h.photoNote} placeId={h.placeId} alt={h.name} className="h-56" />
        <div className="p-6 text-center">
          <h2 role="status" className="font-serif text-5xl">It’s a match!</h2>
          <p className="mt-2 text-muted">Two of you liked the same hotel, so it’s now the group’s stay. Swiping is closed.</p>
          <h3 className="mt-5 font-serif text-3xl">{h.name}</h3>
          <PlaceLine placeId={h.placeId} />
          <p className="text-sm text-muted">{h.area}{h.rating ? ` · ★ ${h.rating}` : ""} · {inr(h.rate)}/night ({h.placeId ? "planning estimate" : "est."}) · your share for {nights} {nights === 1 ? "night" : "nights"} {perPerson} (est.)</p>
          <Btn className="mt-6" onClick={onContinue}>Continue to budget</Btn>
        </div>
      </motion.div>
    </section>
  );
}

// Every hotel liked in this swipe session, side by side, so the solo traveller picks one explicitly.
function Shortlist({ hotels, dest, trip, cap, nights, restart, onChoose }: { hotels: HotelT[]; dest: Destination; trip: Trip; cap: number; nights: number; restart: () => void; onChoose: (id: string) => void }) {
  if (!hotels.length) return (
    <div className="mx-auto max-w-md rounded-2xl border border-cream/15 p-8 text-center">
      <h3 className="font-serif text-3xl">No hotels liked</h3>
      <p className="mt-2 text-muted">You skipped every option. Take another look and like any that could work.</p>
      <Btn className="mt-5" onClick={restart}>Review the hotels again</Btn>
    </div>
  );
  return (
    <div className="mx-auto max-w-5xl">
      <h3 className="text-center font-serif text-3xl">Your shortlist ({hotels.length})</h3>
      <p className="mt-1 text-center text-muted">Compare, then choose the hotel to plan around. Estimates per person.</p>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
        {hotels.map((h) => {
          const stay = h.rate * nights, plan = cap ? generatePlan(dest, h, cap, trip.prefs, trip.days, 1) : null;
          return (
            <li key={h.id} className="glass flex flex-col overflow-hidden rounded-2xl">
              <Photo src={h.photo} note={h.photoNote} placeId={h.placeId} alt={h.name} className="h-40" />
              <div className="flex flex-1 flex-col p-5">
                <h4 className="font-serif text-2xl">{h.name}</h4>
                <p className="text-sm text-muted">{h.area}{h.rating ? ` · ★ ${h.rating}` : ""}</p>
                <PlaceLine placeId={h.placeId} />
                <dl className="mt-3 flex-1 space-y-1 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-muted">{rateLabel(h)}</dt><dd className="font-semibold tabular-nums">{inr(h.rate)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted">Stay, 1 room × {nights} nights (est.)</dt><dd className="font-semibold tabular-nums">{inr(stay)}</dd></div>
                  {plan && <>
                    <div className="flex justify-between gap-3"><dt className="text-muted">Return travel</dt><dd className="tabular-nums">{inr(plan.breakdown.travel)}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-muted">Left for meals, transport, activities</dt><dd className="tabular-nums">{inr(cap - stay - plan.breakdown.travel)}</dd></div>
                    <div className="flex justify-between gap-3 border-t border-cream/15 pt-1"><dt>Trip estimate</dt><dd className="font-semibold tabular-nums">{inr(plan.total)}</dd></div>
                  </>}
                </dl>
                {plan && <p className={`mt-2 text-sm font-semibold ${plan.over ? "text-rose" : "text-forest"}`}>{plan.over ? `Over your cap by ${inr(plan.over)} even after trimming` : plan.adjustments.length ? "Fits your cap with savings" : "Fits your cap comfortably"}</p>}
                <Btn className="mt-4" onClick={() => onChoose(h.id)}>Use this hotel</Btn>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 text-center"><Btn kind="ghost" onClick={restart}>Swipe again (clears these likes)</Btn></div>
    </div>
  );
}

const MOCK = { Aarav: 42000, Meera: 55000, Kabir: 38000 } as Record<string, number>;

function Count({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const [t, setT] = useState(0);
  useEffect(() => { const c = animate(mv, value, { duration: 0.9, onUpdate: (v) => setT(Math.round(v)) }); return () => c.stop(); }, [value, mv]);
  return <>{inr(t)}</>;
}

export function Budget({ trip, update, go, remote }: StepProps) {
  const [who, setWho] = useState("You");
  const [val, setVal] = useState(String((remote ? remote.view.budget.mine : trip.budgets.You) ?? ""));
  // Demo mode only: sample members submit one at a time.
  useEffect(() => {
    if (remote) return;
    const next = trip.members.find((m) => m !== "You" && trip.budgets[m] == null);
    if (!next) return;
    const t = setTimeout(() => update({ budgets: { ...trip.budgets, [next]: MOCK[next] ?? 40000 } }), 1000);
    return () => clearTimeout(t);
  }, [remote, trip.members, trip.budgets, update]);
  const pick = (m: string) => { setWho(m); setVal(String(trip.budgets[m] ?? "")); };
  const n = Number(val), ok = Number.isFinite(n) && n >= 1000 && n <= 10000000;
  const save = () => { if (remote) remote.setBudget(Math.round(n)); else update({ budgets: { ...trip.budgets, [who]: Math.round(n) } }); };
  const saved = remote ? remote.view.budget.mine != null : trip.budgets[who] != null;
  const set = remote ? remote.view.budget.submitted : Object.keys(trip.budgets).length;
  const avg = remote ? remote.view.budget.average : set ? average(trip) : null;
  const host = !remote || remote.view.isHost;
  return (
    <section>
      {trip.mode === "solo"
        ? <Heading kicker="Step · Budget" title="Your budget" sub="Your per-person cap for the whole trip. The itinerary is planned to fit it." />
        : <Heading kicker="Step · Budget" title="Private budgets, shared average" sub="Enter your own budget per person. Others only ever see the group average." />}
      <div className={`mx-auto grid gap-6 ${trip.mode === "solo" ? "max-w-md" : "max-w-4xl md:grid-cols-2"}`}>
        <div className="glass rounded-2xl p-6">
          <p className="text-sm text-muted">{remote ? "Only you can see this amount." : "Demo mode — switch member to preview each person’s own screen"}</p>
          {!remote && trip.members.length > 1 && (
            <div role="radiogroup" aria-label="View as" className="mt-3 flex flex-wrap gap-2">
              {trip.members.map((m) => (
                <button key={m} role="radio" aria-checked={who === m} onClick={() => pick(m)} className={`rounded-full border px-4 py-1.5 text-sm ${who === m ? "btn-sun border-transparent" : "border-cream/25"}`}>{m}</button>
              ))}
            </div>
          )}
          <label className="mt-5 block"><span className="text-sm">{who === "You" ? "Your" : `${who}’s`} budget (₹ per person)</span>
            <input inputMode="numeric" type="number" min={1000} step={500} value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok && save()} className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-4 py-3 text-xl" placeholder="e.g. 45000" />
          </label>
          {val && !ok && <p role="alert" className="mt-2 text-sm text-rose">Enter an amount between ₹1,000 and ₹1,00,00,000.</p>}
          <Btn className="mt-4" disabled={!ok} onClick={save}>Save budget</Btn>
          {saved && <p role="status" className="mt-3 text-sm text-gold">✓ Saved privately.</p>}
        </div>
        {trip.mode === "group" && <div className="glass flex flex-col items-center justify-center rounded-2xl p-6 text-center">
          <p className="text-sm text-muted">Shared view · group average</p>
          <p className="my-3 font-serif text-6xl text-sun" aria-live="polite">{avg != null ? <Count value={avg} /> : "—"}</p>
          <p className="text-sm text-muted">{set} of {trip.members.length} {trip.members.length === 1 ? "traveller has" : "travellers have"} set a budget</p>
          {remote && avg == null && trip.mode === "group" && <p className="mt-2 text-sm">The average appears once {remote.view.budget.needed} people have shared, so no single amount can be worked out.</p>}
          <p className="mt-4 text-xs text-muted">{remote ? "Individual amounts are never sent to other members, links, summaries or print views." : "Demo mode: amounts live only in this browser."}</p>
        </div>}
      </div>
      <div className="mt-8 text-center">
        {host ? <><Btn disabled={!remote && trip.budgets.You == null} onClick={() => go("itinerary")}>Continue to itinerary</Btn>
          {!remote && trip.budgets.You == null && <p className="mt-2 text-sm text-muted">Save your own budget to continue.</p>}</>
          : <p className="text-sm text-muted">The host moves the group on when everyone’s ready.</p>}
      </div>
    </section>
  );
}
