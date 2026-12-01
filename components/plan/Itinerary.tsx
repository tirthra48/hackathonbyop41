"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LOGISTICS, alternatives, generatePlan, hotelPoint, km, travelText, type Plan } from "@/lib/ai";
import { STOP_PHOTOS } from "@/lib/stopPhotos";
import { Destination, Hotel, TAGS, Tag, findDestination, findHotel, hotelsFor, inr } from "@/lib/data";
import { PLACES, findPlace, type Pt } from "@/lib/places";
import { usePlace, type PlaceInfo } from "@/lib/place";
import { average } from "@/lib/trip";
import { longWeekends, type LongWeekend } from "@/lib/holidays";
import { packing, sky, tripWeather, type DayWx, type TripWx } from "@/lib/weather";
import { bookLinks } from "@/lib/book";
import { occupancy } from "@/lib/ai";
import dynamic from "next/dynamic";
import { SAT, type Mark, type MapStop } from "./TripMap";
import { Btn } from "../fx";
import { Waiting } from "./Discover";
import { Heading, StepProps, soloCap } from "./steps";

export const TripMap = dynamic(() => import("./TripMap"), { ssr: false, loading: () => <div className="h-80 rounded-xl bg-cream/5 lg:h-[28rem]" /> });

const PARTS = [["stay", "Stay", "#2f4a3a"], ["travel", "Return travel", "#6f8f7a"], ["food", "Meals", "#a4522c"], ["local", "Local transport", "#b8a27a"], ["activities", "Activities", "#c99a5b"], ["buffer", "Buffer (10% of daily spend)", "#9aa39c"]] as const;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const link = (href: string, text: string) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
const pic = (src: string, alt: string, extra = "") => `<img src="${esc(src)}" alt="${esc(alt)}" ${extra} style="width:100%;height:110px;object-fit:cover;margin:6px 0;border-radius:6px">`;
// Map popover for a numbered stop: name, day and time, and a photo of the actual place when one is verified.
function stopPopup(destId: string, n: number, day: number, time: string, title: string, place: string, osm: string) {
  const ph = STOP_PHOTOS[`${destId}|${title}`];
  const photo = ph ? `${pic(ph.url, place, 'referrerpolicy="no-referrer" onerror="this.remove()"')}<small>Photo: ${link(ph.page, ph.author)}, ${esc(ph.license)} · Wikimedia Commons</small><br>` : "<br><small>No verified photo of this place yet.</small><br>";
  return `<b>${n}. ${esc(title)}</b><br><small>Day ${day} · ${esc(time)}</small>${photo}<small>${esc(place)} · ${link(`https://www.openstreetmap.org/${osm}`, "OpenStreetMap")}</small>`;
}
// Map popover for the hotel pin: the same photo and record as the hotel cards.
function hotelPopup(h: Hotel, real?: PlaceInfo | null) {
  const img = pic;
  const fallback = `${img(h.photo, h.name)}<small>${esc(h.photoNote)}</small><br>`;
  if (!real) return `<b>${esc(h.name)}</b><br>${fallback}<small>${h.placeId ? "Hotel details unavailable right now" : "Sample hotel, approximate area"}</small>`;
  // Google's photo first; if it fails to load, swap in the same representative photo the hotel cards use.
  const swap = `referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(h.photo)}';this.nextElementSibling.textContent='${esc(h.photoNote)}'"`;
  const photo = real.photo ? `${img(real.photo.url, real.name, swap)}<small>Photo: ${real.photo.authors.map((a) => `<a href="${esc(a.uri)}" target="_blank" rel="noopener noreferrer">${esc(a.name)}</a>`).join(", ")} · Google Maps</small><br>` : fallback;
  return `<b>${esc(real.name)}</b>${photo}<small>${esc(real.address)} · Google Maps · <a href="${esc(real.mapsUri)}" target="_blank" rel="noopener noreferrer">View listing</a></small>`;
}

// Pins only for checked coordinates (lib/places.ts); the rest stay in the lists without one.
// `centre` is a looked-up point for a custom destination (no catalogue coordinates).
export function mapStops(plan: Plan, dest: Destination, hotel: Hotel, centre?: Pt | null, real?: PlaceInfo | null) {
  const places = PLACES[dest.id], arrival = places?.arrival;
  // A real hotel at its Google location; otherwise (sample hotel, or Google unavailable) its area's checked point, as the planner uses.
  const hotelPt: Pt | undefined = real ? { lat: real.lat, lng: real.lng, place: real.name, osm: "" } : hotelPoint(dest, hotel);
  const stops: MapStop[] = [];
  plan.days.forEach((d) => d.slots.forEach((x, i) => { const p = places?.stops[x.title]; if (p) stops.push({ key: `slot-${d.n}-${i}`, n: stops.length + 1, day: d.n, title: x.title, place: p.place, lat: p.lat, lng: p.lng, popup: stopPopup(dest.id, stops.length + 1, d.n, x.time, x.title, p.place, p.osm) }); }));
  const last = plan.days.length;
  // Fixed markers for a day (0 = all days). The arrival point only shows on the first and last day.
  const marks = (day: number): Mark[] => [
    ...(hotelPt ? [{ key: "hotel", text: "H", cls: "trip-pin-hotel", title: real ? `Hotel: ${real.name}` : `Hotel area: ${hotelPt.place} (approximate; ${hotel.name} is sample data)`, lat: hotelPt.lat, lng: hotelPt.lng, popup: hotelPopup(hotel, real) }] : []),
    ...(arrival && (day === 1 || day === last) ? [{ key: "arrival", text: "✈", cls: "trip-pin-arrival", title: `Suggested arrival point: ${arrival.place}`, lat: arrival.lat, lng: arrival.lng }] : []),
    ...(!places && centre ? [{ key: "centre", text: "•", cls: "trip-pin-centre", title: `${dest.name}: approximate location (${centre.place})`, lat: centre.lat, lng: centre.lng }] : []),
  ];
  return { stops, hotelPt, arrival, marks, has: stops.length > 0 || !!hotelPt || !!arrival || (!places && !!centre) };
}

export function CostBreakdown({ plan, hotel }: { plan: Plan; hotel: Hotel }) {
  const b = plan.breakdown, days = plan.days.length;
  const note: Record<string, string> = {
    stay: `${inr(plan.rate)}/room × ${plan.nights} nights${plan.rooms ? ` × ${plan.rooms} ${plan.rooms === 1 ? "room" : "rooms"} ÷ ${plan.travellers} ${plan.travellers === 1 ? "traveller" : "travellers"}` : plan.share! > 1 ? " ÷ 2 (twin share)" : ""}`,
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
      <p className="mt-2 text-xs text-muted">{hotel.placeId ? <>Stay uses a planning estimate of {inr(hotel.rate)} per room-night for a {hotel.tier} hotel, not {hotel.name}&apos;s actual price.</> : <>{hotel.name} at {inr(hotel.rate)}/night. Sample prices.</>} Not live rates or availability.</p>
    </section>
  );
}

const WxLine = ({ w, typical }: { w?: DayWx; typical?: boolean }) => w ? <p className="mt-1 text-sm text-muted">{sky(w.code)[0]} {sky(w.code)[1]} · {w.max}° / {w.min}° · {w.rain}{typical && " (typical)"}</p> : null;

export function DayCard({ d, dest, pinOf, active = "", selected = false, onShow, wx, typical }: { d: Plan["days"][number]; dest: Destination; pinOf: (key: string) => number | undefined; active?: string; selected?: boolean; onShow?: () => void; wx?: DayWx; typical?: boolean }) {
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
      <WxLine w={wx} typical={typical} />
      {d.travel && <p className="mt-3 text-sm text-muted">{travelText(d.travel)}</p>}
      <p className="mt-1 text-sm text-muted">🍽 {d.meal} ({dest.name})</p>
    </li>
  );
}


// Compact panel for one day: arrival point, hotel and stops in plan order, with straight-line transfer estimates between mapped points.
type Row = { key: string; time: string; title: string; cost: string; suggested?: boolean; stop?: MapStop; pt?: { lat: number; lng: number }; mark: string; transfer?: boolean };
function DayPanel({ d, last, stops, hotelPt, arrival, active, onPick, wx, typical }: { d: Plan["days"][number]; last: number; stops: MapStop[]; hotelPt?: Pt; arrival?: Pt; active: string; onPick: (s: MapStop) => void; wx?: DayWx; typical?: boolean }) {
  const travel = "In travel cost";
  const sightseeing = !!hotelPt && d.slots.some((_, i) => stops.some((s) => s.key === `slot-${d.n}-${i}`));
  // Plans made before arrival/transfer rows existed get them added here; newer plans carry them as slots.
  const old = !d.slots.some((x) => /^(Arrive (at|in)|Depart from)/.test(x.title));
  const rows: Row[] = [
    ...(old && arrival && d.n === 1 ? [{ key: "arrive", time: "Arrival", title: `Suggested arrival point: ${arrival.place}`, cost: travel, pt: arrival, mark: "✈" }] : []),
    // Sightseeing days start and end at the hotel, so both transfers show.
    ...(sightseeing && d.n !== 1 ? [{ key: "from", time: "Start", title: "From the hotel", cost: "", pt: hotelPt, mark: "H" }] : []),
    ...d.slots.map((x, i) => {
      const key = `slot-${d.n}-${i}`, stop = stops.find((s) => s.key === key);
      const atAirport = /^(Arrive at|Depart from)/.test(x.title) && arrival, atHotel = /^(Arrive & check in|Check in|Settle in|Check out)/.test(x.title);
      const pt = atAirport ? arrival : atHotel ? hotelPt : stop;
      return { key, time: x.time, title: x.title, cost: atAirport ? travel : LOGISTICS.test(x.title) ? "" : x.cost ? inr(x.cost) : "Free", suggested: x.suggested, stop, pt, transfer: x.title.startsWith("Transfer to"),
        mark: atAirport ? "✈" : atHotel && hotelPt ? "H" : stop ? String(stop.n) : "" };
    }),
    // Back to the hotel at the end of a sightseeing day, so the return leg is part of the plan.
    ...(sightseeing && d.n !== last ? [{ key: "back", time: "After", title: "Back to the hotel", cost: "", pt: hotelPt, mark: "H" }] : []),
    ...(old && arrival && d.n === last ? [{ key: "depart", time: "Departure", title: `Depart via ${arrival.place}`, cost: travel, pt: arrival, mark: "✈" }] : []),
  ];
  return (
    <div className="text-sm">
      <p className="font-serif text-xl leading-snug"><span className="text-sun">Day {d.n}</span> · {d.theme}</p>
      <WxLine w={wx} typical={typical} />
      {d.travel && <p className="mt-1 text-xs text-muted">{travelText(d.travel)}</p>}
      <ol className="mt-3">
        {rows.map((r, i) => {
          // A planned transfer row is the connector itself; otherwise show the straight-line hop between mapped rows.
          if (r.transfer) return <li key={r.key}><p className="my-1 ml-3 border-l-2 border-dashed border-cream/25 py-1 pl-4 text-xs text-muted">{r.title}</p></li>;
          const prev = rows[i - 1]?.transfer || (LOGISTICS.test(r.title) && LOGISTICS.test(rows[i - 1]?.title ?? "")) ? undefined : rows[i - 1]?.pt, dist = prev && r.pt ? km(prev, r.pt) : null;
          return (
            <li key={r.key}>
              {dist != null && <p className="my-1 ml-3 border-l-2 border-dashed border-cream/25 py-1 pl-4 text-xs text-muted">{dist < 0.5 ? "Same area" : `Suggested transfer · about ${dist < 10 ? dist.toFixed(1) : Math.round(dist)} km straight-line (estimate, not a route)`}</p>}
              <button type="button" disabled={!r.stop} onClick={() => r.stop && onPick(r.stop)} className={`flex w-full items-start gap-3 rounded-lg p-1.5 text-left ${r.key === active ? "bg-sun/10" : ""} ${r.stop ? "hover:bg-cream/5" : "cursor-default"}`}>
                <span className={`trip-pin shrink-0 ${r.mark === "H" ? "trip-pin-hotel" : r.mark === "✈" ? "trip-pin-arrival" : r.mark ? "" : "trip-pin-dim"}`} style={{ width: 24, height: 24, fontSize: 11 }} aria-hidden>{r.mark || "·"}</span>
                <span className="min-w-0 flex-1"><b className="text-gold">{r.time}</b> · {r.title}{r.suggested && <span className="ml-1 text-xs text-sun">(Suggested)</span>}{!r.pt && !LOGISTICS.test(r.title) && <span className="ml-1 text-xs text-muted">(not on map)</span>}</span>
                <span className="shrink-0 text-right tabular-nums text-muted">{r.cost}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs text-muted">🍽 {d.meal}</p>
    </div>
  );
}

const Terrain3D = dynamic(() => import("./Terrain3D"), { ssr: false, loading: () => <div className="h-full w-full bg-cream/5" /> });

function Packing({ dest, plan, wx, dated }: { dest: Destination; plan: Plan; wx: TripWx | null; dated: boolean }) {
  const items = packing(dest, plan, wx);
  return (
    <section aria-label="Weather and packing" className="glass rounded-2xl p-6">
      <h3 className="font-serif text-2xl">Weather &amp; packing</h3>
      <p className="mt-1 text-sm text-muted">{wx ? (wx.kind === "forecast" ? "Based on the forecast for your dates (Open-Meteo)." : "Based on typical weather: these dates last year (Open-Meteo). Check the forecast closer to the trip.") : dated ? "Weather isn't available right now, so this is based on the trip alone." : "Based on the trip. Add a start date to include the weather."}</p>
      {wx && <ul className="mt-3 flex gap-2 overflow-x-auto pb-1 text-sm">{wx.days.map((w, i) => <li key={w.date} className="shrink-0 rounded-xl border border-cream/15 px-3 py-2"><span className="text-xs text-muted">Day {i + 1}</span><br />{sky(w.code)[0]} {w.max}° / {w.min}°<br /><span className="text-xs text-muted">{w.rain}</span></li>)}</ul>}
      <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">{items.map((x) => <li key={x}>☐ {x}</li>)}</ul>
    </section>
  );
}

function Book({ links }: { links: ReturnType<typeof bookLinks> }) {
  return (
    <section aria-label="Book and check live prices" className="glass no-print rounded-2xl p-6">
      <h3 className="font-serif text-2xl">Book & check live prices</h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {links.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer" className="block h-full rounded-xl border border-cream/20 p-3 hover:bg-cream/5"><b className="block">{l.label} ↗</b><span className="text-xs text-muted">{l.sub}</span></a></li>)}
      </ul>
      <p className="mt-2 text-xs text-muted">Opens the booking site with your dates filled in. Prices there are live; Wandrly&apos;s numbers above are estimates. Wandrly doesn&apos;t book or earn from these links.</p>
    </section>
  );
}

// Read-only plan view: used in the app and on the shared/print page. All amounts are per-person estimates.
// trip: dates and people for weather and booking links (absent on old callers → those sections adapt).
export function ItineraryView({ plan, dest, hotel, budgetLabel = "budget", trip }: { plan: Plan; dest: Destination; hotel: Hotel; budgetLabel?: string; trip?: { start: string; travellers: number; from?: string } }) {
  const b = plan.breakdown, adj = plan.adjustments ?? [];
  const [day, setDay] = useState(1);
  const [active, setActive] = useState("");
  const [list, setList] = useState(false);
  const [three, setThree] = useState(false);
  const [sat, setSat] = useState(true); // Satellite whenever the map first opens; Street map is one tap away
  const satFailed = () => { setSat(false); setNote("Satellite imagery couldn't be loaded right now, so the street map is shown. Try Satellite again later."); };
  const [note, setNote] = useState("");
  const [centre, setCentre] = useState<Pt | null | undefined>(dest.id === "custom" ? undefined : null); // undefined = looking up
  useEffect(() => {
    if (dest.id !== "custom") return;
    let alive = true;
    findPlace(dest.name).then((p) => { if (alive) setCentre(p); });
    return () => { alive = false; };
  }, [dest.id, dest.name]);
  const real = usePlace(hotel.placeId);
  const { stops, hotelPt, arrival, marks, has: hasMap } = mapStops(plan, dest, hotel, centre, real);
  const pinOf = (key: string) => stops.find((x) => x.key === key)?.n;
  // Weather at the hotel (or arrival point / first stop / custom place), once dates are set.
  const wxAt = hotelPt ?? arrival ?? stops[0] ?? centre ?? undefined, start = trip?.start ?? "";
  const [wx, setWx] = useState<TripWx | null>(null);
  useEffect(() => {
    if (!wxAt || !start) { setWx(null); return; }
    let alive = true;
    tripWeather(wxAt.lat, wxAt.lng, start, plan.days.length).then((w) => { if (alive) setWx(w); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the point object is rebuilt each render; its coordinates are what matter
  }, [wxAt?.lat, wxAt?.lng, start, plan.days.length]);
  const wxOf = (n: number) => wx?.days[n - 1], typical = wx?.kind === "typical";
  const mapView = hasMap && !list;
  const d = plan.days.find((x) => x.n === day) ?? plan.days[0];
  const pick = (x: MapStop) => { setDay(x.day); setActive(x.key); };
  const btn = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? "btn-sun border-transparent" : "border-cream/25"}`;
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
      {hasMap && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Day on the map" className="flex flex-wrap gap-2">
            {plan.days.map((x) => <button key={x.n} type="button" aria-pressed={mapView && day === x.n} onClick={() => { setDay(x.n); setActive(""); setList(false); }} className={btn(mapView && day === x.n)}>Day {x.n}</button>)}
          </div>
          <div className="flex gap-2">
            {mapView && (
              <div role="group" aria-label="Base map" className="flex overflow-hidden rounded-full border border-cream/25 text-sm">
                {(["Street map", "Satellite"] as const).map((b) => <button key={b} type="button" aria-pressed={sat === (b === "Satellite")} onClick={() => { setSat(b === "Satellite"); setNote(""); }} className={`px-3 py-1 ${sat === (b === "Satellite") ? "btn-sun" : ""}`}>{b}</button>)}
              </div>
            )}
            {mapView && <button type="button" aria-pressed={three} onClick={() => { setThree((t) => !t); setNote(""); }} className={btn(three)} title="3D terrain (needs WebGL)">3D terrain</button>}
            <button type="button" onClick={() => setList((l) => !l)} className={btn(false)}>{list ? "Map view" : "List view"}</button>
          </div>
        </div>
      )}
      {mapView && (
        <section aria-label="Trip map" className="no-print">
          <div className="relative lg:h-[34rem]">
            <div className="h-80 overflow-hidden rounded-xl border border-cream/15 sm:h-[26rem] lg:h-full">
              {three ? <Terrain3D marks={marks(day)} stops={stops} day={day} active={active} onPick={pick} satellite={sat} onSatelliteFail={satFailed} onFail={() => { setThree(false); setNote("3D terrain isn't available on this device, so the 2D map is shown."); }} />
                : <TripMap marks={marks(day)} stops={stops} day={day} active={active} onPick={pick} satellite={sat} onSatelliteFail={satFailed} className="h-full border-0" />}
            </div>
            <div data-map-panel className="glass mt-3 rounded-xl p-4 lg:absolute lg:right-3 lg:top-3 lg:z-[500] lg:mt-0 lg:max-h-[calc(100%-1.5rem)] lg:w-[22rem] lg:overflow-y-auto lg:shadow-lg">
              <DayPanel d={d} last={plan.days.length} stops={stops} hotelPt={hotelPt} arrival={arrival} active={active} onPick={pick} wx={wxOf(d.n)} typical={typical} />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">{note && <b className="text-cream">{note} </b>}<span className="font-semibold text-forest">H</span> hotel area (approximate; sample hotel) · numbered pins follow the plan{sat && !SAT.sharp && " · satellite imagery is 10 m resolution, so it blurs when zoomed in close (Street map shows more detail)"} · ✈ suggested arrival point (the usual airport or station; return travel is a cost estimate and nothing is booked) · dashed line = stop order, not directions. No routing data is used, so distances are straight-line estimates. Stops without checked coordinates stay in the list without a pin.{centre && <> The {dest.name} pin is an approximate location from OpenStreetMap.</>}</p>
        </section>
      )}
      <ol className={`space-y-4 ${mapView ? "hidden print:block" : ""}`}>
        {plan.days.map((x) => <DayCard key={x.n} d={x} {...{ dest, pinOf, active, typical }} wx={wxOf(x.n)} onShow={hasMap ? () => { setDay(x.n); setList(false); } : undefined} />)}
      </ol>
      <Packing dest={dest} plan={plan} wx={wx} dated={!!start} />
      <CostBreakdown plan={plan} hotel={hotel} />
      {trip && <Book links={bookLinks({ dest, hotel, start, days: plan.days.length, travellers: trip.travellers, rooms: occupancy(trip.travellers).rooms, from: trip.from })} />}
    </div>
  );
}

// Upcoming long weekends (public holidays + weekends, at most one day of leave). Tapping one sets the dates and length.
const short = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); };
function LongWeekends({ trip, pick }: { trip: StepProps["trip"]; pick: (w: LongWeekend) => void }) {
  const [list] = useState(() => longWeekends(new Date(), 4));
  if (!list.length) return null;
  return (
    <div className="sm:col-span-3">
      <p className="text-sm">Upcoming long weekends <span className="text-muted">· tap one to use its dates</span></p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {list.map((w) => {
          const on = trip.start === w.start && trip.days === w.days;
          return (
            <li key={w.start}>
              <button type="button" aria-pressed={on} onClick={() => pick(w)} className={`w-full rounded-xl border px-3 py-2 text-left text-sm ${on ? "border-sun bg-sun/10" : "border-cream/20 hover:bg-cream/5"}`}>
                <b>{w.names.join(" + ")}</b> · {short(w.start)} – {short(w.end)}
                <span className="block text-xs text-muted">{w.days} days{w.leave.length ? ` · take ${short(w.leave[0])} off` : " · no leave needed"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-1 text-xs text-muted">Central Government holidays (Delhi). Your state or employer may differ, and Id dates can move by a day.</p>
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
  const hotel = findHotel(dest, trip.hotel);
  const budget = solo ? soloCap(trip, remote) : remote ? remote.view.budget.average ?? 0 : average(trip);
  const local = generatePlan(dest, hotel, budget, trip.prefs, trip.days, trip.members.length);
  const plan = remote ? saved : local; // connected: generated and saved by the API
  const regenerate = () => { setM(0); setPhase("loading"); };

  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (phase !== "loading") return;
    let alive = true;
    const t = setInterval(() => setM((x) => x + 1), 650);
    // Connected: pending edits are saved first, then the API generates and saves the plan. Demo: the plan is local.
    (remote ? remote.generate() : Promise.resolve(true)).then((ok) => { if (alive) { setFailed(!ok); setPhase("done"); } });
    return () => { alive = false; clearInterval(t); };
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
            {host && <LongWeekends trip={trip} pick={(w) => update({ start: w.start, days: Math.min(14, Math.max(2, w.days)) })} />}
            <fieldset className="sm:col-span-3"><legend className="mb-2 text-sm">Preferences</legend>
              <div className="flex flex-wrap gap-2">{TAGS.map((t) => <button key={t} type="button" aria-pressed={trip.prefs.includes(t)} onClick={() => toggle(t)} className={`rounded-full border px-4 py-1.5 text-sm capitalize ${trip.prefs.includes(t) ? "btn-sun border-transparent" : "border-cream/25"}`}>{t}</button>)}</div></fieldset>
            <div className="sm:col-span-3">{host ? <Btn onClick={regenerate}>{plan && shown === "done" ? "Regenerate itinerary" : "Generate itinerary"}</Btn> : <span className="text-sm text-muted">Only the host can change these.</span>}</div>
          </fieldset>
          {failed && host && (
            <div role="alert" className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border border-rose/40 bg-rose/5 p-4 text-sm">
              <span>{plan ? "Couldn’t make a new itinerary just now. Your last itinerary is still shown below." : "Couldn’t make the itinerary just now."}{remote?.error && <> ({remote.error.text})</>}</span>
              <Btn kind="ghost" className="!px-4 !py-1.5 text-sm" onClick={regenerate}>Try again</Btn>
            </div>
          )}
          {shown === "done" && !plan && !failed && <Waiting text={remote?.error?.text ?? "The host hasn't generated the itinerary yet."} />}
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
              <ItineraryView plan={plan} dest={dest} hotel={hotel} budgetLabel={solo ? "budget" : "group average budget"} trip={{ start: trip.start, travellers: trip.members.length, from: trip.answers?.city }} />
              <div className="mt-8 text-center">{host && <Btn onClick={() => go("share")}>Share this plan</Btn>}</div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
