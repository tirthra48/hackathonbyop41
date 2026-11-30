"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { simVote } from "@/lib/ai";
import { usePlace } from "@/lib/place";
import { Btn } from "../fx";

// Real votes from the API (connected mode). Without it, other members' votes are simulated (demo mode).
export type Votes = { likes: Record<string, number>; mine: Record<string, boolean>; vote: (id: string, like: boolean) => void; canPick: boolean };
export type Card = { id: string; title: string; photo: string; photoNote?: string; placeId?: string; pos?: string; badge?: string; chips?: string[]; details: [string, string][] };

// Card photo. Real hotels (placeId): the property's own photo from Google Places with its author and Google Maps credit;
// if Google has none or it fails to load, the hotel's local "Representative photo" (`src`). Nothing at all → "Photo unavailable".
export function Photo({ src, note, placeId, alt, pos, className = "h-56" }: { src?: string; note?: string; placeId?: string; alt: string; pos?: string; className?: string }) {
  const [bad, setBad] = useState<string[]>([]); // urls that failed to load
  const p = usePlace(placeId);
  if (placeId && p === undefined) return <div aria-hidden className={`w-full animate-pulse bg-cream/10 ${className}`} />;
  const google = placeId && p?.photo && !bad.includes(p.photo.url) ? p.photo : null;
  const url = google?.url ?? (src && !bad.includes(src) ? src : "");
  if (!url) return <div role="img" aria-label={`${alt}: photo unavailable`} className={`grid w-full place-items-center bg-cream/10 text-sm text-muted ${className}`}>Photo unavailable</div>;
  const authors = google?.authors ?? [];
  return (
    <div className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={`${alt}${note ? ` (${note.toLowerCase()})` : ""}`} draggable={false} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBad((b) => [...b, url])} className={`w-full object-cover ${className}`} style={{ objectPosition: pos }} />
      {google ? (
        <span className="absolute bottom-2 left-2 right-2 truncate rounded bg-black/65 px-2 py-0.5 text-xs text-white">
          {authors.length > 0 && <>Photo: {authors.map((a, i) => <a key={a.uri + i} href={a.uri} target="_blank" rel="noopener noreferrer" className="underline">{a.name}</a>)} · </>}Google Maps
        </span>
      ) : note && <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-0.5 text-xs text-white">{note}</span>}
    </div>
  );
}

// Address and Google Maps link for a real hotel, as Google returns them.
export function PlaceLine({ placeId }: { placeId?: string }) {
  const p = usePlace(placeId);
  if (!placeId) return null;
  if (p === undefined) return <p className="text-sm text-muted">Loading address…</p>;
  if (!p) return <p className="text-sm text-muted">Address unavailable right now.</p>;
  return <p className="text-sm text-muted">{p.address} <span className="whitespace-nowrap">· Google Maps · <a href={p.mapsUri} target="_blank" rel="noopener noreferrer" className="underline">View listing</a></span></p>;
}

// Like/Skip through cards (buttons, keys ← →, or drag). Afterwards: `result` (e.g. a solo shortlist of this
// session's likes) if given, otherwise the most-liked card with the group's vote bars.
export default function SwipeDeck({ cards, members, noun, onPick, onVote, votes, result }: { cards: Card[]; members: string[]; noun: string; onPick: (id: string) => void; onVote?: (id: string, like: boolean) => void; votes?: Votes; result?: (liked: string[], restart: () => void) => ReactNode }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [mine, setMine] = useState<Record<string, boolean>>({});
  const [last, setLast] = useState("");
  const done = i >= cards.length;

  const vote = useCallback((like: boolean) => {
    if (i >= cards.length) return;
    const c = cards[i];
    setDir(like ? 1 : -1);
    setMine((m) => ({ ...m, [c.id]: like }));
    votes?.vote(c.id, like);
    onVote?.(c.id, like);
    const others = votes ? [] : members.filter((m) => m !== "You").map((m) => `${m} ${simVote(m, c.id) ? "👍" : "👎"}`);
    setLast(`You ${like ? "liked" : "skipped"} ${c.title}.${others.length ? " " + others.join(", ") : ""}`);
    setI(i + 1);
  }, [i, cards, members, votes, onVote]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select")) return;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "l") vote(true);
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "s") vote(false);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [vote]);

  const restart = () => { setI(0); setMine({}); setLast(""); }; // a fresh session: earlier likes don't carry over
  if (done) return result ? <>{result(cards.filter((x) => mine[x.id]).map((x) => x.id), restart)}</> : <Tally {...{ cards, members, noun, onPick, votes, restart }} mine={votes?.mine ?? mine} />;
  const c = cards[i];
  return (
    <div className="mx-auto max-w-md">
      <p className="mb-3 text-sm text-muted">{i + 1} of {cards.length} · drag, use ← / → keys, or the buttons</p>
      <div className="relative h-[31rem]">
        <AnimatePresence custom={dir} mode="popLayout">
          <motion.article
            key={c.id} custom={dir} aria-label={c.title}
            variants={{ enter: { opacity: 0, scale: 0.94 }, center: { opacity: 1, scale: 1, x: 0, rotate: 0 }, exit: (d: number) => ({ x: d * 420, opacity: 0, rotate: d * 10 }) }}
            initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}
            drag="x" dragSnapToOrigin dragElastic={0.6} onDragEnd={(_, p) => p.offset.x > 110 ? vote(true) : p.offset.x < -110 ? vote(false) : undefined}
            className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden rounded-3xl border border-cream/15 bg-panel shadow-lg active:cursor-grabbing"
          >
            <Photo key={c.id} src={c.photo} note={c.photoNote} placeId={c.placeId} alt={c.title} pos={c.pos} />
            <div className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-3"><h3 className="font-serif text-3xl">{c.title}</h3>{c.badge && <span className="rounded-full bg-gold/20 px-3 py-1 text-sm text-gold">{c.badge}</span>}</div>
              <PlaceLine placeId={c.placeId} />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">{c.details.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
              {c.chips && <ul className="flex flex-wrap gap-2">{c.chips.map((x) => <li key={x} className="rounded-full border border-cream/20 px-3 py-1 text-xs">{x}</li>)}</ul>}
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="mt-5 flex justify-center gap-4">
        <Btn kind="ghost" onClick={() => vote(false)} aria-label={`Skip ${c.title}`}>✕ Skip</Btn>
        <Btn onClick={() => vote(true)} aria-label={`Like ${c.title}`}>♥ Like</Btn>
      </div>
      <p role="status" aria-live="polite" className="mt-4 min-h-6 text-center text-sm text-muted">{last}</p>
    </div>
  );
}

function Tally({ cards, members, mine, noun, onPick, restart, votes }: { cards: Card[]; members: string[]; mine: Record<string, boolean>; noun: string; onPick: (id: string) => void; restart: () => void; votes?: Votes }) {
  const rows = cards.map((c, idx) => ({ c, idx, n: votes ? votes.likes[c.id] ?? 0 : members.filter((m) => (m === "You" ? mine[c.id] : simVote(m, c.id))).length }));
  const best = [...rows].sort((a, b) => b.n - a.n || Number(!!mine[b.c.id]) - Number(!!mine[a.c.id]) || a.idx - b.idx)[0];
  if (!best || best.n === 0) return (
    <div className="mx-auto max-w-md rounded-3xl border border-cream/15 p-8 text-center">
      <h3 className="font-serif text-3xl">No matches yet</h3>
      <p className="mt-2 text-muted">{votes ? `No one has liked a ${noun} yet. Votes update as others swipe.` : `Nobody liked a ${noun}. Swipe again and give one a chance.`}</p>
      <Btn className="mt-5" onClick={restart}>Swipe again</Btn>
    </div>
  );
  return (
    <div className="mx-auto max-w-xl">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14 }} className="overflow-hidden rounded-2xl border border-cream/15 bg-panel">
        <Photo src={best.c.photo} note={best.c.photoNote} placeId={best.c.placeId} alt={best.c.title} pos={best.c.pos} className="h-48" />
        <div className="p-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-sun">{members.length > 1 ? "Most liked so far" : "Your pick"}</p>
          <h3 className="mt-1 font-serif text-4xl">{best.c.title}</h3>
          <PlaceLine placeId={best.c.placeId} />
          <p className="mt-1 text-muted">{best.n} of {members.length} liked it</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {votes && !votes.canPick ? <p className="text-sm text-muted">Waiting for the host to choose.</p> : <Btn onClick={() => onPick(best.c.id)}>Choose {best.c.title}</Btn>}
            <Btn kind="ghost" onClick={restart}>Swipe again</Btn>
          </div>
        </div>
      </motion.div>
      <ul className="mt-6 space-y-3" aria-label="Votes">
        {rows.map(({ c, n }) => (
          <li key={c.id} className="flex items-center gap-3 text-sm">
            <span className="w-40 shrink-0 truncate">{c.title}</span>
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-cream/10"><motion.span className="block h-full rounded-full btn-sun" initial={{ width: 0 }} animate={{ width: `${(n / members.length) * 100}%` }} transition={{ duration: 0.8 }} /></span>
            <span className="w-8 text-right tabular-nums">{n}/{members.length}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
