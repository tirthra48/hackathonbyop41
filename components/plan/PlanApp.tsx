"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { APP_NAME, GROUP_HREF, SOLO_HREF } from "@/lib/config";
import { CONNECTED, api, supabase, toTrip, useRemoteTrip, useSession, type Remote, type View } from "@/lib/remote";
import { Step, useTrip } from "@/lib/trip";
import { motion, useReducedMotion } from "framer-motion";
import { Btn } from "../fx";
import Discover, { Waiting } from "./Discover";
import { Budget, Hotel, Invite, type StepProps } from "./steps";
import Itinerary from "./Itinerary";
import Recap, { Photo } from "./Recap";
import Share from "./Share";

const LABELS: Record<Step, string> = { invite: "Invite", destination: "Destination", hotel: "Hotel", budget: "Budget", itinerary: "Itinerary", share: "Share", recap: "Recap" };
const NAME_KEY = "wandrly-name", tripKey = (m: string) => `wandrly-remote-${m}`;
const store = { get: (k: string) => { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } }, set: (k: string, v: string) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* storage blocked: nothing to remember */ } } };

function Header({ onReset }: { onReset?: () => void }) {
  const session = useSession();
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
      <Link href="/" className="font-serif text-2xl">{APP_NAME}</Link>
      <div className="flex items-center gap-4 text-sm">
        {onReset && <button className="text-muted underline" onClick={onReset}>Start over</button>}
        {session && <Profile session={session} />}
      </div>
    </header>
  );
}

// Round profile button (Google photo, else initials) with a small panel: edit the name the group sees, see how
// you're signed in, sign out. The name is saved to the account (display_name, which Google sign-in never overwrites)
// and to every trip you're in.
function Profile({ session }: { session: Session }) {
  const u = session.user, meta = u.user_metadata ?? {}, guest = !!u.is_anonymous;
  const current = String(meta.display_name || meta.name || meta.full_name || u.email?.split("@")[0] || "Traveller");
  const photo = guest ? "" : String(meta.avatar_url || meta.picture || "");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(current);
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", away); addEventListener("keydown", away);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", away); };
  }, [open]);
  const initials = current.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().slice(0, 40);
    if (!n || n === current) return;
    setState("saving");
    try {
      await api("/api/me", { method: "PATCH", body: JSON.stringify({ name: n }) });
      const { error } = await supabase!.auth.updateUser({ data: { display_name: n } });
      if (error) throw error;
      store.set(NAME_KEY, n);
      setState("saved");
    } catch { setState("error"); }
  };
  // Guests have no account to sign back in with, so warn before they lose their trips.
  const signOut = () => { if (!guest || confirm("You're a guest. Signing out means you can't get back to your trips. Sign out anyway?")) supabase?.auth.signOut(); };
  return (
    <div ref={box} className="relative">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={`Profile: ${current}`} onClick={() => { setOpen((o) => !o); setName(current); setState(""); }}
        className="grid size-9 place-items-center overflow-hidden rounded-full bg-forest text-sm font-semibold text-white ring-2 ring-cream/10 hover:ring-sun/50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" /> : initials}
      </button>
      {open && (
        <div role="dialog" aria-label="Your profile" className="glass absolute right-0 z-[1000] mt-2 w-72 rounded-2xl p-4 shadow-lg">
          <p className="font-semibold">{current}</p>
          <p className="text-xs text-muted">{guest ? "Guest on this browser" : `Signed in with Google${u.email ? ` · ${u.email}` : ""}`}</p>
          <form onSubmit={save} className="mt-4">
            <label className="block text-sm">Name shown to the group
              <input value={name} maxLength={40} autoFocus onChange={(e) => { setName(e.target.value); setState(""); }} autoComplete="name"
                className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-3 py-2" /></label>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span role="status" className={`text-xs ${state === "error" ? "text-rose" : "text-muted"}`}>{state === "saving" ? "Saving…" : state === "saved" ? "Saved. Your group sees it within a few seconds." : state === "error" ? "Couldn't save. Try again." : ""}</span>
              <Btn type="submit" className="!px-4 !py-1.5 text-sm" disabled={!name.trim() || name.trim() === current || state === "saving"}>Save</Btn>
            </div>
          </form>
          <button type="button" onClick={signOut} className="mt-4 w-full rounded-full border border-cream/25 py-2 text-sm hover:bg-cream/5">Sign out</button>
        </div>
      )}
    </div>
  );
}

const Chooser = () => (
  <main id="main" className="mx-auto max-w-3xl px-5 py-16 text-center">
    <h1 className="font-serif text-5xl">How are you travelling?</h1>
    <div className="mt-8 flex flex-wrap justify-center gap-4"><Btn href={SOLO_HREF}>Solo</Btn><Btn kind="ghost" href={GROUP_HREF}>With a group</Btn></div>
  </main>
);

export default function PlanApp() {
  return CONNECTED ? <Connected /> : <Demo />;
}

// ── Demo mode: no Supabase configured. Everything stays in this browser.
function Demo() {
  const sp = useSearchParams(), router = useRouter();
  const q = sp.get("mode"), fresh = sp.get("new"), start = sp.get("start");
  const mode = q === "solo" || q === "group" ? q : null;
  const { trip, update, reset } = useTrip(mode);
  const [photos, setPhotos] = useState<Photo[]>([]);
  // ?new=1 (from the landing page) starts a fresh trip once, then drops the flag from the URL.
  const loaded = !!trip;
  useEffect(() => {
    if (!fresh || !mode || !loaded) return;
    reset(mode);
    router.replace(`/plan?mode=${mode}${start ? `&start=${start}` : ""}`);
  }, [fresh, mode, loaded, start, reset, router]);
  if (!trip) return <><Header />{mode ? <Waiting text="Loading your trip…" /> : <Chooser />}</>;
  return (
    <>
      <Header onReset={() => { if (confirm("Start a new trip? This clears the current one.")) { setPhotos([]); reset(trip.mode); } }} />
      <p className="mx-auto mb-4 max-w-5xl px-5 text-sm"><span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-gold">Demo mode</span> <span className="text-muted">No account needed. Friends, votes and budgets of others are simulated, and data stays in this browser.</span></p>
      <Flow p={{ trip, update, go: (s) => update({ step: s }) }} photos={photos} setPhotos={setPhotos} />
    </>
  );
}

// ── Connected mode: Supabase sign-in, trips saved through the Node API.
function Connected() {
  const sp = useSearchParams(), router = useRouter(), session = useSession();
  const mode = sp.get("mode"), invite = sp.get("invite"), id = sp.get("trip"), fresh = sp.get("new"), start = sp.get("start");
  const [err, setErr] = useState("");

  // Turn ?mode= or ?invite= into a real trip id, then keep only ?trip= in the URL.
  useEffect(() => {
    if (!session || id) return;
    const displayName = store.get(NAME_KEY);
    const go = (tripId: string, m?: string) => { if (m) store.set(tripKey(m), tripId); router.replace(`/plan?trip=${tripId}${start ? `&start=${start}` : ""}`); };
    if (invite) api<{ tripId: string }>(`/api/invites/${encodeURIComponent(invite)}/join`, { method: "POST", body: JSON.stringify({ displayName }) }).then((r) => go(r.tripId), (e) => setErr(e.message));
    else if (mode === "solo" || mode === "group") {
      const last = fresh ? "" : store.get(tripKey(mode));
      if (last) go(last);
      else api<View>("/api/trips", { method: "POST", body: JSON.stringify({ mode, displayName }) }).then((v) => go(v.trip.id, mode), (e) => setErr(e.message));
    }
  }, [session, id, invite, mode, fresh, start, router]);

  if (session === undefined) return <><Header /><Waiting text="Loading…" /></>;
  if (!session) return <><Header /><SignIn joining={!!invite} /></>;
  if (err) return <><Header /><Problem text={err} /></>;
  if (!id) return mode || invite ? <><Header /><Waiting text={invite ? "Joining the trip…" : "Creating your trip…"} /></> : <><Header /><Chooser /></>;
  // Keyed by account: if the sign-in changes (e.g. Google in another tab), the trip reloads as the new account
  // instead of showing the old account's form while every request is refused.
  return <RemoteTrip key={session.user.id} id={id} />;
}

function RemoteTrip({ id }: { id: string }) {
  const r = useRemoteTrip(id);
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>([]); // recap photos stay in this browser
  // 404 = the trip is gone or this account isn't one of its members (the API doesn't say which, by design).
  // Forget it in this browser so "New trip" doesn't reopen it, and say what happened instead of showing a stale form.
  // A trip this browser remembered that no longer opens (deleted, or another account's) → just start a fresh one of that kind.
  const remembered = (["solo", "group"] as const).find((m) => store.get(tripKey(m)) === id);
  useEffect(() => { if (r.error?.status === 404 && remembered) { store.set(tripKey(remembered), ""); router.replace(`/plan?mode=${remembered}&new=1`); } }, [r.error, remembered, router]);
  if (r.error?.status === 404) return <><Header />{remembered ? <Waiting text="Starting a fresh trip…" /> : <NoAccess />}</>;
  if (!r.view) return <><Header />{r.error ? <Problem text={r.error.text} /> : <Waiting text="Loading your trip…" />}</>;
  const remote = r as Remote;
  const trip = toTrip(r.view);
  const go = (s: Step) => r.update({ step: s });
  return (
    <>
      <Header onReset={() => { if (confirm("Start a new trip? This one stays saved for its members.")) { store.set(tripKey(trip.mode), ""); router.push(`/plan?mode=${trip.mode}&new=1`); } }} />
      <p className="mx-auto mb-4 max-w-5xl px-5 text-sm text-muted">{r.view.isHost ? "You're the host" : "You're a member"} · {r.view.members.length} {r.view.members.length === 1 ? "traveller" : "travellers"} · {r.saving ? <span role="status" className="font-semibold text-cream">Saving…</span> : "saved"}{r.error && <span role="alert" className="ml-2 text-rose">· {r.error.text}</span>}</p>
      <Flow p={{ trip, update: r.update, go, remote }} photos={photos} setPhotos={setPhotos} />
    </>
  );
}

function SignIn({ joining }: { joining: boolean }) {
  const [name, setName] = useState(store.get(NAME_KEY));
  const [busy, setBusy] = useState<"" | "google" | "guest">("");
  const [err, setErr] = useState("");
  // 1. Google: saved to the Google account, so trips open on any device. Google returns here (this exact URL, with any
  //    invite code) and Supabase finishes the sign-in; the name shown to the group comes from the Google profile.
  const google = async () => {
    setBusy("google"); setErr("");
    const { error } = await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.href } });
    if (error) { setErr(`Google sign-in isn't available right now (${error.message}). You can continue as a guest.`); setBusy(""); }
  };
  // 2. Guest = an anonymous Supabase account: trips, invites and votes all work, tied to this browser only.
  const guest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setErr("Add your name so the group knows who you are."); return; }
    store.set(NAME_KEY, name.trim());
    setBusy("guest"); setErr("");
    const { error } = await supabase!.auth.signInAnonymously({ options: { data: { name: name.trim(), display_name: name.trim() } } });
    if (error) { setErr(`Guest sign-in isn't available right now (${error.message}). Try Google instead.`); setBusy(""); }
  };
  return (
    <main id="main" className="mx-auto max-w-md px-5 py-12">
      <h1 className="font-serif text-4xl">{joining ? "Join the trip" : "Start your trip"}</h1>
      <p className="mt-2 text-muted">Sign in with Google to keep your trips on every device, or continue as a guest on this one.</p>
      <div className="mt-8 space-y-6">
        <section aria-labelledby="opt-google">
          <h2 id="opt-google" className="text-sm font-semibold uppercase tracking-widest text-muted">Option 1 · Recommended</h2>
          <button type="button" onClick={google} disabled={!!busy}
            className="mt-2 flex w-full items-center justify-center gap-3 rounded-full border border-cream/30 bg-white px-6 py-3 font-semibold text-[#1f1f1f] transition-colors hover:bg-[#f2f2f2] disabled:opacity-50">
            <svg aria-hidden viewBox="0 0 48 48" className="size-5"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
            {busy === "google" ? "Opening Google…" : "Sign in with Google"}
          </button>
          <p className="mt-2 text-xs text-muted">Google shares your name and email address with Wandrly. Only your name is shown to the group, and we never post anything.</p>
        </section>
        <div className="flex items-center gap-3 text-sm text-muted" aria-hidden><span className="h-px flex-1 bg-cream/15" />or<span className="h-px flex-1 bg-cream/15" /></div>
        <form onSubmit={guest} aria-labelledby="opt-guest">
          <h2 id="opt-guest" className="text-sm font-semibold uppercase tracking-widest text-muted">Option 2 · No account</h2>
          <label className="mt-2 block text-sm">Your name (shown to the group)
            <input maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" className="mt-1 w-full rounded-xl border border-cream/20 bg-panel px-4 py-3" /></label>
          <Btn type="submit" kind="ghost" className="mt-3 w-full" disabled={!!busy}>{busy === "guest" ? "Please wait…" : "Continue as guest"}</Btn>
          <p className="mt-2 text-xs text-muted">Your trip stays in this browser. Clearing site data or signing out loses access.</p>
        </form>
        {err && <p role="alert" className="text-sm text-rose">{err}</p>}
      </div>
    </main>
  );
}

// Shown when the signed-in account can't open this trip. Usually the trip was started as a guest in this browser and
// the browser has since signed in with Google (or another account): guest trips belong to that guest session only.
const NoAccess = () => (
  <div role="alert" className="mx-auto mt-10 max-w-md rounded-2xl border border-cream/15 p-8">
    <h1 className="font-serif text-3xl">This trip isn’t on your account</h1>
    <p className="mt-3 text-muted">You’re signed in with a different account from the one that created this trip, so it can’t be opened or changed from here. This usually happens after signing in with Google when the trip was started as a guest.</p>
    <p className="mt-3 text-muted">Start a new trip on this account. For a group trip, ask the host for a fresh invite link.</p>
    <div className="mt-5 flex flex-wrap gap-3"><Btn href="/plan?mode=solo&new=1">New solo trip</Btn><Btn kind="ghost" href="/plan?mode=group&new=1">New group trip</Btn></div>
  </div>
);

const Problem = ({ text, onNew }: { text: string; onNew?: boolean }) => (
  <div role="alert" className="mx-auto mt-10 max-w-md rounded-2xl border border-cream/15 p-8 text-center">
    <p>{text}</p>
    {onNew && <div className="mt-4 flex justify-center gap-3"><Btn href="/plan?mode=solo&new=1">New solo trip</Btn><Btn kind="ghost" href="/plan?mode=group&new=1">New group trip</Btn></div>}
  </div>
);

// Shared step flow for both modes.
// Checkmark drawn once when a step completes; static when it was already done on load or with reduced motion.
function Check({ animate }: { animate: boolean }) {
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 shrink-0 text-forest [.btn-sun_&]:text-ink">
      <motion.path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"
        initial={animate && !still ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: "easeOut" }} />
    </svg>
  );
}

function Flow({ p, photos, setPhotos }: { p: StepProps; photos: Photo[]; setPhotos: React.Dispatch<React.SetStateAction<Photo[]>> }) {
  const { trip, go, remote } = p;
  useEffect(() => { window.scrollTo(0, 0); }, [trip.step]);
  const steps = (Object.keys(LABELS) as Step[]).filter((s) => trip.mode === "group" || s !== "invite");
  const cur = steps.indexOf(trip.step);
  const host = !remote || remote.view.isHost;
  // Later steps need earlier choices; fall back politely if state is incomplete.
  const after = (s: Step) => steps.indexOf(trip.step) > steps.indexOf(s);
  // A step is done only while its data exists, so an earlier edit (e.g. a new destination clears the hotel) clears later checks.
  const budgetSet = remote ? remote.view.budget.mine != null : trip.budgets.You != null;
  const planned = remote ? !!remote.view.trip.itinerary : !!(trip.dest && trip.hotel && budgetSet && after("itinerary"));
  const done: Record<Step, boolean> = { invite: trip.members.length > 1, destination: !!trip.dest, hotel: !!trip.hotel, budget: budgetSet, itinerary: planned, share: planned && after("share"), recap: false };
  const [doneAtLoad] = useState(() => new Set(steps.filter((s) => done[s]))); // shown static; only new completions animate
  const missing: Step | null = after("destination") && !trip.dest ? "destination" : after("hotel") && !trip.hotel ? "hotel"
    : !remote && (["itinerary", "share"] as Step[]).includes(trip.step) && trip.budgets.You == null ? "budget" : null;
  return (
    <>
      <nav aria-label="Progress" className="mx-auto max-w-5xl overflow-x-auto px-5 pb-4">
        <ol className="flex min-w-max gap-2 text-sm">
          {steps.map((s, i) => (
            <li key={s}><button disabled={i > cur || !host} aria-current={i === cur ? "step" : undefined} onClick={() => go(s)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 ${i === cur ? "btn-sun border-transparent font-semibold" : i < cur ? "border-cream/40" : "border-cream/15 text-muted"}`}>
              {done[s] && <Check animate={!doneAtLoad.has(s)} />}{i + 1}. {LABELS[s]}{done[s] && <span className="sr-only"> (done)</span>}</button></li>
          ))}
        </ol>
      </nav>
      {/* While a step change saves, ignore clicks so a double click can't hit the next step's buttons. */}
      <main id="main" aria-busy={remote?.saving || undefined} className={`mx-auto max-w-5xl px-5 pb-24 pt-6 ${remote?.saving ? "pointer-events-none opacity-80" : ""}`}>
        {missing ? (
          <div role="alert" className="mx-auto max-w-md rounded-2xl border border-cream/15 p-8 text-center">
            <p>Something is missing from your trip.</p>{host && <Btn className="mt-4" onClick={() => go(missing)}>Go to {LABELS[missing]}</Btn>}
          </div>
        ) : (
          <>
            {trip.step === "invite" && <Invite {...p} />}
            {trip.step === "destination" && <Discover {...p} />}
            {trip.step === "hotel" && <Hotel {...p} />}
            {trip.step === "budget" && <Budget {...p} />}
            {trip.step === "itinerary" && <Itinerary {...p} />}
            {trip.step === "share" && <Share {...p} />}
            {trip.step === "recap" && <Recap {...p} photos={photos} setPhotos={setPhotos} />}
          </>
        )}
      </main>
    </>
  );
}

