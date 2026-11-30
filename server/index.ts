import express from "express";
import type { NextFunction, Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { DESTINATIONS, TAGS, findDestination, findHotel, hotelsFor, PLACE_IDS } from "../lib/data.ts";
import type { Tag } from "../lib/data.ts";
import { generatePlan } from "../lib/ai.ts";
import { fillFreeTime, suggestionsEnabled } from "./suggest.ts";
import { placeInfo, placesEnabled } from "./places.ts";

const env = process.env;
const missing = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"].filter((k) => !env[k]);
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
// Service role: trips, members and votes. It has no grant on budgets (see the migration).
const admin = missing.length ? null : createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, opts);
// The member's own JWT: budgets go through RLS as that member.
const asUser = (token: string) => createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!, { ...opts, global: { headers: { Authorization: `Bearer ${token}` } } });

const STEPS = ["invite", "destination", "hotel", "budget", "itinerary", "share", "recap"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Ctx = { user: User; db: SupabaseClient; trip: Record<string, any> };
class HttpError extends Error { status: number; constructor(status: number, msg: string) { super(msg); this.status = status; } }
const fail = (status: number, msg: string): never => { throw new HttpError(status, msg); };
const must = <T>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown, lo: number, hi: number) => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? (v as number) : fail(400, `Expected a whole number from ${lo} to ${hi}.`));
// Name shown to the group: the one the user set in their profile, else what the sign-in screen sent, else Google's name.
const nameOf = (u: User, v: unknown) => str(u.user_metadata?.display_name, 40) || str(v, 40) || str(u.user_metadata?.name, 40) || (u.email ?? "Traveller").split("@")[0].slice(0, 40);

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));
app.get("/api/health", (_req, res) => { res.json({ ok: true, supabase: !missing.length, suggestions: suggestionsEnabled, places: placesEnabled }); });

// Real hotel details from Google Places, for catalogue Place IDs only (so the key can't be spent on arbitrary lookups).
// No sign-in needed: the read-only shared page shows hotels too. Not cached: Google's terms allow storing only the Place ID.
app.get("/api/places/:placeId", async (req, res) => {
  if (!PLACE_IDS.has(req.params.placeId)) return void res.status(404).json({ error: "Unknown hotel." });
  if (!placesEnabled) return void res.status(503).json({ error: "Hotel details aren't configured (GOOGLE_MAPS_API_KEY)." });
  try { res.json(await placeInfo(req.params.placeId)); }
  catch (e) { console.error("Places:", (e as Error).message); res.status(502).json({ error: "Couldn't load this hotel from Google right now." }); }
});
app.use("/api", (_req, res, next) => (missing.length ? res.status(503).json({ error: `API not configured. Missing: ${missing.join(", ")}` }) : next()));

// Every route below needs a valid Supabase access token.
app.use("/api", async (req, res, next) => {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return void res.status(401).json({ error: "Sign in first." });
  const user = await admin!.auth.getUser(token).then((r) => r.data.user, () => null); // malformed tokens throw
  if (!user) return void res.status(401).json({ error: "Your session has expired. Sign in again." });
  res.locals.user = user;
  res.locals.db = asUser(token);
  next();
});

// Loads the trip only for its members; host-only routes pass host = true.
const load = (host = false) => async (req: Request, res: Response, next: NextFunction) => {
  const id = String(req.params.id);
  if (!UUID.test(id)) fail(404, "Trip not found.");
  const user = res.locals.user as User;
  const trip = must(await admin!.from("trips").select("*").eq("id", id).maybeSingle());
  const me = trip && must(await admin!.from("trip_members").select("user_id").eq("trip_id", id).eq("user_id", user.id).maybeSingle());
  if (!trip || !me) fail(404, "Trip not found, or you are not a member.");
  if (host && trip!.host_id !== user.id) fail(403, "Only the host can do that.");
  res.locals.trip = trip;
  next();
};

async function view({ user, db, trip }: Ctx) {
  const [members, votes, summary, mine] = await Promise.all([
    admin!.from("trip_members").select("user_id, display_name, joined_at").eq("trip_id", trip.id).order("joined_at").then(must),
    admin!.from("votes").select("user_id, kind, option_id, liked").eq("trip_id", trip.id).then(must),
    db.rpc("trip_budget_summary", { p_trip: trip.id }).then(must),
    db.from("budgets").select("amount").eq("trip_id", trip.id).eq("user_id", user.id).maybeSingle().then(must),
  ]);
  const likes: Record<string, Record<string, number>> = { destination: {}, hotel: {} };
  const myVotes: Record<string, Record<string, boolean>> = { destination: {}, hotel: {} };
  for (const v of votes ?? []) {
    if (v.liked) likes[v.kind][v.option_id] = (likes[v.kind][v.option_id] ?? 0) + 1;
    if (v.user_id === user.id) myVotes[v.kind][v.option_id] = v.liked;
  }
  const s = (summary as { submitted: number; average: number | null }[])[0] ?? { submitted: 0, average: null };
  const { host_id, ...rest } = trip;
  return {
    trip: rest, isHost: host_id === user.id,
    members: (members ?? []).map((m) => ({ id: m.user_id, name: m.display_name, isHost: m.user_id === host_id, isMe: m.user_id === user.id })),
    likes, myVotes,
    // Only my own amount plus the shared summary. Never anyone else's amount.
    budget: { mine: (mine as { amount: number } | null)?.amount ?? null, submitted: s.submitted, average: s.average, needed: 3 },
  };
}
const send = async (res: Response) => res.json(await view(res.locals as Ctx));

app.post("/api/trips", async (req, res) => {
  const user = res.locals.user as User;
  const mode = req.body?.mode === "solo" ? "solo" : req.body?.mode === "group" ? "group" : fail(400, "mode must be solo or group.");
  const trip = must(await admin!.from("trips").insert({
    host_id: user.id, mode, name: str(req.body?.name, 60), step: mode === "solo" ? "destination" : "invite",
    invite_code: randomBytes(9).toString("base64url"),
  }).select("*").single());
  must(await admin!.from("trip_members").insert({ trip_id: trip.id, user_id: user.id, display_name: nameOf(user, req.body?.displayName) }));
  res.locals.trip = trip;
  res.status(201);
  await send(res);
});

app.post("/api/invites/:code/join", async (req, res) => {
  const user = res.locals.user as User;
  const code = str(req.params.code, 32);
  const trip = must(await admin!.from("trips").select("id, mode").eq("invite_code", code).maybeSingle());
  if (!trip || trip.mode !== "group") fail(404, "This invite link is not valid. Ask the host for a fresh one.");
  const r = await admin!.from("trip_members").insert({ trip_id: trip!.id, user_id: user.id, display_name: nameOf(user, req.body?.displayName) });
  if (r.error && r.error.code !== "23505") throw new Error(r.error.message); // 23505: already a member
  res.json({ tripId: trip!.id });
});

app.get("/api/trips/:id", load(), (_req, res) => send(res));

// Profile: the signed-in user renames themselves in every trip they belong to (the browser saves it to their account too).
app.patch("/api/me", async (req, res) => {
  const user = res.locals.user as User, name = str(req.body?.name, 40);
  if (!name) fail(400, "Name can't be empty.");
  must(await admin!.from("trip_members").update({ display_name: name }).eq("user_id", user.id));
  res.json({ name });
});

// Host-only trip edits, except that any member may move a matched group on from Hotel to Budget.
// Every field is checked against the catalogue or a range.
app.patch("/api/trips/:id", load(), async (req, res) => {
  const b = req.body ?? {}, trip = res.locals.trip, p: Record<string, unknown> = {};
  const onToBudget = Object.keys(b).join() === "step" && b.step === "budget" && trip.step === "hotel" && !!trip.hotel_matched_at;
  if (trip.host_id !== (res.locals.user as User).id && !onToBudget) fail(403, "Only the host can do that.");
  if ("name" in b) p.name = str(b.name, 60);
  if ("step" in b) p.step = STEPS.includes(b.step) ? b.step : fail(400, "Unknown step.");
  if ("days" in b) p.days = int(b.days, 2, 14);
  if ("start" in b) p.start_date = b.start === "" || b.start === null ? null : /^\d{4}-\d{2}-\d{2}$/.test(b.start) ? b.start : fail(400, "start must be YYYY-MM-DD.");
  if ("prefs" in b) p.prefs = Array.isArray(b.prefs) ? [...new Set(b.prefs.filter((t: Tag) => TAGS.includes(t)))] : fail(400, "prefs must be a list.");
  if ("answers" in b) p.answers = b.answers === null ? null : cleanAnswers(b.answers);
  if ("dest" in b) {
    const d = str(b.dest, 40);
    Object.assign(p, { dest: d ? findDestination(d).name : "", hotel: "", hotel_matched_at: null, itinerary: null });
    must(await admin!.from("votes").delete().eq("trip_id", trip.id).eq("kind", "hotel")); // hotel ids repeat across places
  }
  if ("hotel" in b) {
    if (trip.hotel_matched_at && !("dest" in b)) fail(409, "The group already matched on a hotel.");
    const dest = findDestination(String(p.dest ?? trip.dest));
    p.hotel = b.hotel === "" || hotelsFor(dest).some((h) => h.id === b.hotel) ? b.hotel : fail(400, "Unknown hotel for this destination.");
  }
  if (!Object.keys(p).length) fail(400, "Nothing to update.");
  res.locals.trip = must(await admin!.from("trips").update({ ...p, updated_at: new Date().toISOString() }).eq("id", trip.id).select("*").single());
  await send(res);
});

function cleanAnswers(a: Record<string, unknown>) {
  if (!a || typeof a !== "object") fail(400, "answers must be an object.");
  return {
    country: str(a.country, 40) || "India", city: str(a.city, 40),
    scope: ["domestic", "international", "both"].includes(a.scope as string) ? a.scope : "both",
    style: ["relaxed", "adventurous", "mix"].includes(a.style as string) ? a.style : "mix",
    interests: Array.isArray(a.interests) ? a.interests.filter((t) => TAGS.includes(t)) : [],
    month: int(a.month, 0, 12), days: int(a.days, 2, 14), budgetMin: int(a.budgetMin, 0, 10000000), budgetMax: int(a.budgetMax, 0, 10000000),
  };
}

app.put("/api/trips/:id/votes", load(), async (req, res) => {
  const { user, trip } = res.locals as Ctx;
  const kind = req.body?.kind, option = str(req.body?.option, 40);
  const valid = kind === "destination" ? DESTINATIONS.some((d) => d.id === option) : kind === "hotel" ? hotelsFor(findDestination(trip.dest)).some((h) => h.id === option) : false;
  if (!valid || typeof req.body?.liked !== "boolean") fail(400, "Unknown option to vote on.");
  if (kind === "hotel") {
    // One transaction locks the trip row: the first two-member match wins and later votes can't replace it.
    must(await admin!.rpc("cast_hotel_vote", { p_trip: trip.id, p_user: user.id, p_option: option, p_liked: req.body.liked }));
    res.locals.trip = must(await admin!.from("trips").select("*").eq("id", trip.id).single());
  } else must(await admin!.from("votes").upsert({ trip_id: trip.id, user_id: user.id, kind, option_id: option, liked: req.body.liked }, { onConflict: "trip_id,user_id,kind,option_id" }));
  await send(res);
});

// Own budget only, written with the member's JWT so RLS applies too. Amounts are never logged.
app.put("/api/trips/:id/budget", load(), async (req, res) => {
  const { user, db, trip } = res.locals as Ctx;
  const amount = int(req.body?.amount, 1000, 10000000);
  must(await db.from("budgets").upsert({ trip_id: trip.id, user_id: user.id, amount, updated_at: new Date().toISOString() }, { onConflict: "trip_id,user_id" }));
  await send(res);
});

app.post("/api/trips/:id/itinerary", load(true), async (_req, res) => {
  const { db, trip } = res.locals as Ctx;
  if (!trip.dest || !trip.hotel) fail(400, "Pick a destination and hotel first.");
  const dest = findDestination(trip.dest), hotel = findHotel(dest, trip.hotel); // saved trips may hold an older sample hotel id
  const [summary, members] = await Promise.all([
    db.rpc("trip_budget_summary", { p_trip: trip.id }).then(must),
    admin!.from("trip_members").select("user_id", { count: "exact", head: true }).eq("trip_id", trip.id),
  ]);
  const average = (summary as { average: number | null }[])[0]?.average ?? 0; // 0 → budget not shared yet, so no over-budget flag
  const plan = await fillFreeTime(generatePlan(dest, hotel, average, trip.prefs as Tag[], trip.days, members.count ?? 1), dest, hotel, trip.prefs as Tag[]);
  res.locals.trip = must(await admin!.from("trips").update({ itinerary: plan, updated_at: new Date().toISOString() }).eq("id", trip.id).select("*").single());
  await send(res);
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  const status = err instanceof HttpError ? err.status : 500;
  if (status === 500) console.error("API error:", err.message); // message only: request bodies may hold budgets
  res.status(status).json({ error: status === 500 ? "Something went wrong. Try again." : err.message });
});

// On Vercel the exported app runs as a function; locally it listens on PORT.
if (!env.VERCEL) {
  const port = Number(env.PORT ?? 4000);
  app.listen(port, () => console.log(`Wandrly API on http://localhost:${port}${missing.length ? ` (not configured, missing ${missing.join(", ")})` : ""}`));
}
export default app;
