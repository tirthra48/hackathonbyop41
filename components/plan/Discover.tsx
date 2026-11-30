"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { simVote } from "@/lib/ai";
import { COST_EXCLUDES, COST_INCLUDES, DESTINATIONS, TAGS, inr, monthName, seasonLabel } from "@/lib/data";
import { DEFAULT_ANSWERS, rank, type Answers, type Scope } from "@/lib/discover";
import { Btn } from "../fx";
import { Heading, type StepProps } from "./steps";
import { nextMonthStart } from "@/lib/trip";

const COUNTRIES = [...new Set(DESTINATIONS.map((d) => d.country))].sort();
const BUDGETS: [string, number, number][] = [["Any budget", 0, 0], ["Under ₹30,000", 0, 30000], ["₹30,000 – ₹60,000", 30000, 60000], ["₹60,000 – ₹1,00,000", 60000, 100000], ["₹1,00,000 – ₹2,00,000", 100000, 200000], ["Over ₹2,00,000", 200000, 0]];
const field = "mt-1 w-full rounded-xl border border-cream/20 bg-panel px-3 py-3";
const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm ${on ? "btn-sun border-transparent" : "border-cream/25 hover:bg-cream/5"}`;

function Choice<T extends string>({ legend, value, options, onChange }: { legend: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset><legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={chip(value === v)}>{l}</button>)}
      </div>
    </fieldset>
  );
}

const PATHS = [
  ["known", "I have a place in mind", "Enter a destination to start planning.", "Enter destination", "/img/dest/udaipur.jpg"],
  ["surprise", "Surprise me", "Answer four quick questions to find places that fit your trip.", "Find my destination", "/img/dest/ladakh.jpg"],
] as const;
type Path = "" | (typeof PATHS)[number][0];

// Each card is one button (the "button" inside is only a label). `from` re-focuses the card you came back from.
function PathCards({ onPick, from }: { onPick: (p: Path) => void; from: Path }) {
  return (
    <ul className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 sm:gap-6">
      {PATHS.map(([id, title, sub, cta, photo]) => (
        <li key={id} className="flex">
          <button autoFocus={from === id} onClick={() => onPick(id)} className="group glass flex w-full overflow-hidden sm:flex-col rounded-2xl text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[.99]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="w-28 shrink-0 object-cover sm:aspect-[16/10] sm:w-full" />
            <span className="flex flex-1 flex-col p-4 sm:p-6 sm:pb-6">
              <span className="font-serif text-xl font-semibold sm:text-3xl">{title}</span>
              <span className="mt-1 block text-sm text-muted sm:mb-5 sm:text-base">{sub}</span>
              <span className={`mt-3 inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors sm:mt-auto sm:px-5 sm:py-2.5 sm:text-base ${id === "surprise" ? "border-transparent bg-sun text-white group-hover:bg-[#8e4524]" : "border-cream/35 group-hover:bg-cream/5"}`}>
                {cta}<span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Known({ value, setValue, onKnown, back }: { value: string; setValue: (v: string) => void; onKnown: (name: string) => void; back: () => void }) {
  return (
    <form className="glass mx-auto max-w-xl rounded-2xl p-5" onSubmit={(e) => { e.preventDefault(); if (value.trim()) onKnown(value.trim()); }}>
      <label htmlFor="known" className="font-serif text-2xl">Where are you going?</label>
      <div className="mt-3 flex gap-2">
        <input id="known" autoFocus list="places" value={value} onChange={(e) => setValue(e.target.value)} maxLength={40} placeholder="e.g. Manali or Lisbon" className="min-w-0 flex-1 rounded-xl border border-cream/20 bg-ink px-3 py-3" />
        <datalist id="places">{DESTINATIONS.map((d) => <option key={d.id} value={d.name} />)}</datalist>
        <Btn type="submit" disabled={!value.trim()}>Continue</Btn>
      </div>
      <button type="button" onClick={back} className="mt-4 text-sm text-muted underline">← Back to options</button>
    </form>
  );
}

// Controlled by Discover, so going back to the chooser keeps the answers.
function Questions({ a, setA, onDone, back }: { a: Answers; setA: React.Dispatch<React.SetStateAction<Answers>>; onDone: (a: Answers) => void; back: () => void }) {
  const set = (p: Partial<Answers>) => setA((x) => ({ ...x, ...p }));
  const budget = BUDGETS.findIndex(([, lo, hi]) => lo === a.budgetMin && hi === a.budgetMax);
  return (
    <div className="mx-auto max-w-2xl">
      <form className="space-y-7" onSubmit={(e) => { e.preventDefault(); onDone(a); }}>
        <button type="button" onClick={back} className="text-sm text-muted underline">← Back to options</button>
        <fieldset className="grid gap-4 sm:grid-cols-2"><legend className="mb-2 font-semibold">1. Where are you departing from?</legend>
          <label className="block text-sm">Country
            <select autoFocus value={a.country} onChange={(e) => set({ country: e.target.value })} className={field}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="block text-sm">City
            <input value={a.city} maxLength={40} onChange={(e) => set({ city: e.target.value })} className={field} /></label>
        </fieldset>
        <Choice<Scope> legend="2. Where would you like to go?" value={a.scope} onChange={(scope) => set({ scope })}
          options={[["domestic", `Within ${a.country}`], ["international", "Abroad"], ["both", "Open to both"]]} />
        <div className="space-y-4">
          <Choice legend="3. What pace suits you?" value={a.style} onChange={(style) => set({ style })} options={[["relaxed", "Relaxed"], ["adventurous", "Adventurous"], ["mix", "A mix"]]} />
          <fieldset><legend className="mb-2 text-sm">Interests (pick any)</legend>
            <div className="flex flex-wrap gap-2">{TAGS.map((t) => { const on = a.interests.includes(t); return <button key={t} type="button" aria-pressed={on} onClick={() => set({ interests: on ? a.interests.filter((x) => x !== t) : [...a.interests, t] })} className={`${chip(on)} capitalize`}>{t}</button>; })}</div>
          </fieldset>
        </div>
        <fieldset className="grid gap-4 sm:grid-cols-3"><legend className="mb-2 font-semibold">4. When, for how long, and roughly how much?</legend>
          <label className="block text-sm">Month
            <select value={a.month} onChange={(e) => set({ month: Number(e.target.value) })} className={field}><option value={0}>Flexible</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{monthName(i + 1)}</option>)}</select></label>
          <label className="block text-sm">Days
            <select value={a.days} onChange={(e) => set({ days: Number(e.target.value) })} className={field}>{Array.from({ length: 13 }, (_, i) => <option key={i}>{i + 2}</option>)}</select></label>
          <label className="block text-sm">Budget cap per person (optional)
            <select value={Math.max(0, budget)} onChange={(e) => { const [, lo, hi] = BUDGETS[Number(e.target.value)]; set({ budgetMin: lo, budgetMax: hi }); }} className={field}>{BUDGETS.map(([l], i) => <option key={l} value={i}>{l}</option>)}</select></label>
        </fieldset>
        <Btn type="submit">Show places</Btn>
      </form>
    </div>
  );
}

export default function Discover({ trip, update, remote }: StepProps) {
  const canEdit = !remote || remote.view.isHost;
  const [editing, setEditing] = useState(false);
  const start = useSearchParams().get("start"); // landing page "Help me find a destination"
  const [path, setPath] = useState<Path>(start === "surprise" ? "surprise" : "");
  const [shown, setShown] = useState(6);
  const [mine, setMine] = useState<Record<string, boolean>>({}); // demo mode votes
  const group = trip.mode === "group";
  // A month picked in "Surprise me" prefills the start date, unless a date is already set (the traveller's choice wins).
  const choose = (name: string) => update({ dest: name, hotel: "", matched: false, step: "hotel", ...(trip.answers?.month && !trip.start && { start: nextMonthStart(trip.answers.month) }) });
  const a = trip.answers;
  const [draft, setDraft] = useState<Answers>({ ...DEFAULT_ANSWERS, ...a });
  const [place, setPlace] = useState("");
  const [from, setFrom] = useState<Path>("");
  const backTo = () => { setFrom(path); setPath(""); };

  if (!a || editing) {
    if (!canEdit) return <Waiting text="The host is answering a few questions about the trip. Places to vote on will appear here." />;
    return (
      <section>
        <h2 className="mb-6 text-center font-serif text-4xl font-semibold tracking-tight sm:mb-8 sm:text-5xl">Where to?</h2>
        {!path && !editing ? <PathCards onPick={setPath} from={from} />
          : path === "known" ? <Known value={place} setValue={setPlace} onKnown={choose} back={backTo} />
          : <Questions a={draft} setA={setDraft} back={() => { backTo(); setEditing(false); }} onDone={(x) => {
            setEditing(false); setShown(6);
            // Solo: the discovery budget becomes the trip cap, so it isn't asked again.
            const cap = !group && x.budgetMax ? x.budgetMax : 0;
            update({ answers: x, days: x.days, prefs: x.interests, ...(cap && !remote && { budgets: { ...trip.budgets, You: cap } }) });
            if (cap && remote) remote.setBudget(cap);
          }} />}
      </section>
    );
  }

  const { matches, hint } = rank(a);
  const likes = (id: string) => remote ? remote.view.likes.destination[id] ?? 0 : trip.members.filter((m) => (m === "You" ? mine[id] : simVote(m, id))).length;
  const myVote = (id: string) => (remote ? remote.view.myVotes.destination[id] : mine[id]);
  const vote = (id: string, liked: boolean) => (remote ? remote.vote("destination", id, liked) : setMine((m) => ({ ...m, [id]: liked })));
  const top = group ? [...matches].sort((x, y) => likes(y.d.id) - likes(x.d.id))[0] : undefined;
  const when = a.month ? monthName(a.month) : "flexible dates";
  return (
    <section>
      <Heading kicker="Destination" title="Places that fit" sub={`From ${a.city || a.country} · ${a.scope === "both" ? "home or abroad" : a.scope === "domestic" ? `within ${a.country}` : "abroad"} · ${a.style} · ${a.days} days · ${when}`} />
      <div className="mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted"><b>Estimates only</b>, per person for {a.days} days, not live prices or availability. Includes: {COST_INCLUDES} Excludes: {COST_EXCLUDES}{a.country !== "India" && " Costs assume departure from India."}</p>
        {canEdit && <Btn kind="ghost" onClick={() => setEditing(true)}>Edit preferences</Btn>}
      </div>
      {hint && <p role="status" className="mx-auto mb-6 max-w-5xl rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm">{hint}</p>}
      {group && top && likes(top.d.id) > 0 && <p className="mx-auto mb-6 max-w-5xl text-sm">Most liked so far: <b>{top.d.name}</b> ({likes(top.d.id)} of {trip.members.length})</p>}
      <ul className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {matches.slice(0, shown).map(({ d, cost, reasons }) => (
          <li key={d.id} className="glass flex flex-col overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.photo} alt="" loading="lazy" className="h-40 w-full object-cover" />
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-serif text-2xl">{d.name}</h3>
              <p className="text-sm text-muted">{d.country} · {d.vibe}</p>
              <ul className="mt-3 flex-1 space-y-1 text-sm">{reasons.slice(0, 3).map((r) => <li key={r}>✓ {r}</li>)}</ul>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-muted">Est. per person</dt><dd className="font-semibold">≈ {inr(cost)}</dd></div>
                <div><dt className="text-muted">Best months</dt><dd className="font-semibold">{seasonLabel(d)}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {group && <>
                  <button aria-pressed={myVote(d.id) === true} onClick={() => vote(d.id, true)} className={chip(myVote(d.id) === true)}>👍 Like</button>
                  <button aria-pressed={myVote(d.id) === false} onClick={() => vote(d.id, false)} className={chip(myVote(d.id) === false)}>Skip</button>
                  <span className="text-sm text-muted">{likes(d.id)}/{trip.members.length}</span>
                </>}
                {canEdit && <Btn className="ml-auto !px-4 !py-2 text-sm" onClick={() => choose(d.name)}>Choose</Btn>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {shown < matches.length && <Btn kind="ghost" onClick={() => setShown((n) => n + 6)}>See more ({matches.length - shown})</Btn>}
      </div>
      {!canEdit && <p className="mt-6 text-center text-sm text-muted">Vote on the places you like. The host makes the final pick.</p>}
      {!remote && group && <p className="mt-6 text-center text-xs text-muted">Demo mode: other members’ votes are simulated.</p>}
    </section>
  );
}

export const Waiting = ({ text }: { text: string }) => <p role="status" className="mx-auto max-w-md rounded-2xl border border-cream/15 p-8 text-center text-muted">{text}</p>;
