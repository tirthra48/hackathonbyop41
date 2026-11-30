# Wandrly

Solo and group trip planner. A short set of travel-agent questions ranks 26 destinations (India and abroad), then the trip moves through hotel, private budgets, a day-by-day itinerary, sharing and a photo recap.

- **Web:** Next.js App Router, React, TypeScript, Tailwind (`app/`, `components/`, `lib/`)
- **API:** Node.js + Express (`server/`). It handles trip creation, invite redemption, votes, budgets and itinerary generation.
- **Database:** Supabase Postgres + Supabase Auth (`supabase/migrations/`)

Without Supabase settings, the app runs in a **demo mode** with a visible label. It uses sample friends, simulated votes and browser storage. Connected mode starts automatically once the variables below are set.

## Run

Requires Node 22.18+ (the API runs TypeScript directly with Node).

```powershell
npm install
npm --prefix server install
npm run api        # API on http://localhost:4000 (reads server/.env)
npm run dev        # web on http://localhost:3000 (reads .env.local)
```

The web app forwards `/api/*` to `API_URL`, so browsers and phones only need the web address.

Checks: `npm test` (ranking, costs and planner self-check), `npm run typecheck` (web + API), `npm run lint`, `npm run build`.

## Supabase setup

1. Create a Supabase project.
2. Apply the three migrations in `supabase/migrations/`, in order: `20261129000000_init.sql`, `20261129000100_api_grants.sql` (new Supabase projects need this grant for the API), then `20261130000000_hotel_match.sql` (group hotel match). The API's hotel votes need the last one, so apply it before deploying this API version. Paste each into **SQL Editor → Run**, or use `npx supabase link --project-ref <ref>` and then `npx supabase db push`.
3. **Authentication → Sign In / Providers:** enable **Google** (paste the OAuth client ID and secret from Google Cloud; that client's redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback` and its JavaScript origins are the site URLs) and turn on **Allow anonymous sign-ins** (powers "Continue as guest"). The sign-in screen offers exactly these two. Before a public launch, also enable CAPTCHA there so bots cannot mass-create guest accounts.
4. **Authentication → URL Configuration:** set Site URL to `http://localhost:3000`. Add redirect URLs `http://localhost:3000/**` and `http://<your-LAN-IP>:3000/**`.
5. **Project Settings → API keys:** copy the values into the env files.

| File | Variable | Value |
|---|---|---|
| `.env.local` | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `.env.local` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
| `.env.local` | `API_URL` | `http://localhost:4000` |
| `server/.env` | `SUPABASE_URL` | Project URL |
| `server/.env` | `SUPABASE_ANON_KEY` | anon / publishable key |
| `server/.env` | `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key (**server only**) |
| `server/.env` | `ANTHROPIC_API_KEY` | Optional Claude API key (**server only**). When set, generating an itinerary asks Claude (Opus 5.5) to replace "Free time to explore" with specific free things to do, marked "Suggested". Without it, or if the call fails, the plan keeps its free-time slots. |
| `server/.env` | `GOOGLE_MAPS_API_KEY` | Optional Google Places API (New) key (**server only**). Turns on real hotels: name, address, location and photo from Google. Without it, real hotels show our name and "Photo unavailable". |

Start from `.env.example` and `server/.env.example`. Real `.env*` files are git-ignored. Restart `npm run dev` after changing `.env.local`.

### How privacy is enforced

- The API validates every request's Supabase access token, then checks membership and host-only actions.
- `trips`, `trip_members` and `votes` have RLS on and no browser policies, so only the API's service role reaches them. Primary keys block duplicate memberships and duplicate votes for the same member and option.
- `budgets` is reached only with the member's own token. RLS allows each member to read and write only their own row. The service role has **no** grant on it, so even an API bug can't read other people's amounts.
- The group average comes from the `trip_budget_summary()` function. It returns nothing to non-members and hides the average until **3** budgets are in, so no single amount can be worked out. A solo trip shows its one budget to its owner.
- Share links, WhatsApp text, print views and saved itineraries carry only the group average (or nothing yet), never individual budgets or member names. The API never logs request bodies.

## Deploy on Vercel

The website and the API are two Vercel projects from this same repo. The website forwards `/api/*` to `API_URL`; if that is missing it points at `localhost:4000`, and Vercel answers 404 (`DNS_HOSTNAME_RESOLVED_PRIVATE`).

1. **API project:** Add New → Project → this repo → **Root Directory `server`** (keep "Include files outside the Root Directory" on, the API uses `lib/`). Vercel detects Express from `server/index.ts`, which exports the app. Environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, optional `ANTHROPIC_API_KEY`. Deploy, then open `https://<api-project>.vercel.app/api/health`; it should show `"supabase":true`.
2. **Website project:** Settings → Environment Variables → `API_URL` = the API project's URL (no trailing slash), plus `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Redeploy**: the `/api` forwarding is fixed at build time.
3. **Supabase:** Authentication → URL Configuration → add the website URL to Redirect URLs (`https://<site>.vercel.app/**`) so Google sign-in can return to the site.

## Test invites from a second device

1. Put both devices on the same Wi-Fi. Run both services and open the web app **via the LAN address** that `npm run dev` prints (e.g. `http://192.168.1.20:3000`), not `localhost`, because invite links use the address you're on.
2. On device A: **Group → Sign in with Google** (or continue as a guest) → copy or WhatsApp the invite link.
3. On device B: open the link → sign in with a different Google account (or as a guest) → you join the same trip. Device A sees the new member within about 3 seconds (polling).

If Windows asks, allow Node through the firewall on private networks.

## Demo script (about 3 minutes)

1. **Landing:** the Spiti Valley photo, with Solo and Group on the first screen.
2. **Solo → Surprise me:** India, Mumbai → *Within India* → *Relaxed* + beach and food → December, 4 days → *Show places*. Each card gives a reason, an estimated cost and its best months. Try *See more*, then *Edit preferences* → *Abroad*, *Adventurous*, mountains → Nepal, Bhutan and others. Pick *Abroad* + *Under ₹30,000* to see the hint about which filter to broaden.
3. **Solo hotels:** Manali with *Under ₹30,000* → like all four hotels → the shortlist shows each one's nightly price, stay and trip estimate → *Use this hotel* → the itinerary fits ₹30,000. Edit the budget to ₹20,000 to see the options to pick a cheaper liked hotel or a shorter stay. *I know where I'm going* skips the questions.
4. **Group (connected):** create a trip and open the invite on a second phone. Both members vote on the shortlist, then the host chooses. Hotels are swiped: the first hotel two members like is locked for everyone ("It's a match!", saved in the database, so it survives a refresh), then anyone can continue to the budget.
5. **Budget:** each person saves their own amount. The average stays hidden until 3 are in. Reload to show it persists.
6. **Itinerary:** the host generates the plan. It opens on the map: pick a day to see its numbered stops, the hotel and straight-line transfer estimates. *List view* shows every day; *3D terrain* tilts the Manali map (2D if WebGL is missing). Totals add up, and the plan flags when it's over budget.
7. **Share:** *Share itinerary PDF* opens the phone's share menu (pick WhatsApp); *Download PDF* works everywhere. The PDF has no budgets or member details. The read-only link and print view are still there. **Recap:** add photos and record a video (stays on the device).

## Where prices come from

Every amount is a per-person INR estimate; nothing is a live rate.

- **Real hotels** (`lib/realHotels.ts`, 19 destinations): only the Google Place ID plus our own name, locality and tier are stored. Name, address, location and photo are fetched live from Google Places by the API (`GET /api/places/:placeId`, catalogue IDs only), with the photo author and "Google Maps" credit shown. Their nightly figure is a **planning estimate for the tier** (budget/mid/upscale/luxury, scaled by the destination's daily cost), never the property's price; no Google rating is shown. Find and check Place IDs with `npm --prefix server run places:lookup -- <destination ids>`; it keeps a match only when Google's name and location agree with ours.
- **Sample hotels** (the other 7 destinations, and older saved trips): fixed sample nightly room rates in `lib/data.ts` (`HOTELS`) for Goa, Bali, Manali, Jaipur and Dubai. Other places use `genericHotels`, a rule that scales four rates by the destination's daily cost. Stay per person = rate × nights × rooms ÷ travellers, with up to 2 travellers per room (3 people = 2 rooms), in `generatePlan` (`lib/ai.ts`).
- **Travel:** one fixed return-travel figure per destination (`transport` in `lib/data.ts`), from a major Indian city.
- **Food and local transport:** rule-based from the destination's `foodPerDay` (meals = foodPerDay, ×1.25 with the food interest; local transport = 40%, or 20% when trimming), in `lib/ai.ts`.
- **Activities:** fixed sample costs per activity in `lib/data.ts`. Claude's suggestions (optional) only fill free slots and are always ₹0.
- **Buffer:** 10% of food, local transport and activities.
- **Discovery estimates** ("≈ ₹… for N days") use `transport + perDay × days` (`estimate` in `lib/data.ts`).

## Notes

- The catalogue is in `lib/data.ts` and ranking is in `lib/discover.ts`. Both are deterministic and editable. Costs are **indicative INR estimates** (what's included is listed on screen), not live prices or availability. Hotels are sample data.
- The itinerary planner (`lib/ai.ts`) runs in the API in connected mode and in the browser in demo mode. It uses no paid AI service.
- Photo credits are in `lib/photo-credits.json` and the site footer. All photos are Wikimedia Commons images under CC BY / CC BY-SA / CC0; the hero is by Timothy A. Gonsalves (CC BY-SA 4.0). No property photos are licensed, so hotel cards show a real hotel photo of the same type, marked **Representative photo**.
- **Solo budget:** the cap picked in discovery (e.g. "Under ₹30,000" → ₹30,000) carries through to hotels and the itinerary, and can be edited there. The planner keeps your hotel, dates and length. It trims local transport, then food-focused dining, then paid activities, then meals, until the plan fits. If it still doesn't fit, it shows the breakdown and offers a cheaper hotel you liked or a shorter stay. It never switches anything without your click.
- The 3D view uses MapLibre with open AWS Terrain Tiles; `npm install` copies its worker to `public/` (git-ignored).
- Recap photos stay in memory on the device (lost on reload). Recording uses `MediaRecorder`.
