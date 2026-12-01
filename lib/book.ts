// "Book & check live prices" links, prefilled with the trip's dates, people and rooms. Wandrly doesn't book anything
// and earns nothing from these; the sites show live prices and availability.
import type { Destination, Hotel } from "./data.ts";
import { PLACES } from "./places.ts";

export type BookLink = { label: string; sub: string; href: string };
const q = encodeURIComponent;
const shift = (iso: string, n: number) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };

export function bookLinks(o: { dest: Destination; hotel: Hotel; start: string; days: number; travellers: number; rooms: number; from?: string }): BookLink[] {
  const { dest, hotel, start, days, travellers, rooms } = o, from = o.from?.trim();
  const end = start ? shift(start, days - 1) : "", out = start ? shift(start, Math.max(1, days - 1)) : "";
  const arrival = PLACES[dest.id]?.arrival?.place ?? "";
  const airport = arrival && !/railway|junction|station/i.test(arrival) ? arrival.replace(/\s*\(.*?\)\s*/g, " ").trim() : dest.name;
  const links: BookLink[] = [];
  // Real hotels by name; sample hotels are made up, so search their area instead.
  const ss = hotel.placeId ? `${hotel.name}, ${hotel.area}` : `${hotel.area}, ${dest.name}`;
  links.push({
    label: hotel.placeId ? `${hotel.name} on Booking.com` : `Hotels in ${hotel.area} on Booking.com`,
    sub: start ? `${start} to ${out} · ${travellers} ${travellers === 1 ? "guest" : "guests"}, ${rooms} ${rooms === 1 ? "room" : "rooms"}` : "Add a start date for dated prices",
    href: `https://www.booking.com/searchresults.html?ss=${q(ss)}&group_adults=${travellers}&no_rooms=${rooms}&group_children=0${start ? `&checkin=${start}&checkout=${out}` : ""}`,
  });
  if (!/railway|junction|station/i.test(arrival)) links.push({
    label: `Flights${from ? ` from ${from}` : ""} to ${airport}`,
    sub: start ? `Google Flights · ${start} to ${end}` : "Google Flights",
    href: `https://www.google.com/travel/flights?q=${q(`Flights${from ? ` from ${from}` : ""} to ${airport}${start ? ` on ${start} through ${end}` : ""}`)}`,
  });
  // IRCTC can't be opened prefilled, so this is a search for the route and date (domestic trips only).
  if (dest.country === "India" || !dest.country) links.push({
    label: `Trains${from ? ` from ${from}` : ""} to ${dest.name}`,
    sub: start ? `Search for ${start}; book on IRCTC` : "Search; book on IRCTC",
    href: `https://www.google.com/search?q=${q(`trains${from ? ` from ${from}` : ""} to ${dest.name}${start ? ` on ${start}` : ""}`)}`,
  });
  return links;
}
