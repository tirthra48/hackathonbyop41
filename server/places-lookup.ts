// Finds the Google Place ID for each real hotel we list, checks it, and writes lib/realHotels.ts.
// Run: npm --prefix server run places:lookup [-- kerala goa ...]   (needs GOOGLE_MAPS_API_KEY in server/.env)
// A match is kept only when Google's name contains our name's key words AND the place is within 60 km of a
// checked point for that destination (lib/places.ts). Everything else is printed as REJECTED for a hand check.
import { readFileSync, writeFileSync } from "node:fs";
import { searchHotel, placesEnabled } from "./places.ts";
import { PLACES } from "../lib/places.ts";
import { DESTINATIONS } from "../lib/data.ts";
import { REAL_HOTELS, type RealHotel, type Tier } from "../lib/realHotels.ts";

type C = [name: string, area: string, tier: Tier];
// Our own picks: well-known properties, one per tier where possible. Only the Place ID comes from Google.
const CANDIDATES: Record<string, C[]> = {
  // Lake Palace Resort left out: Google's only match was a 31-review listing without a website.
  kerala: [["Kumarakom Lake Resort", "Kumarakom", "luxury"], ["Ramada by Wyndham Alleppey", "Alappuzha", "upscale"], ["Brunton Boatyard", "Fort Kochi", "luxury"], ["Punnamada Resort", "Alappuzha", "upscale"], ["Zostel Alleppey", "Alappuzha", "budget"]],
  goa: [["Taj Fort Aguada Resort & Spa", "Candolim", "luxury"], ["Panjim Inn", "Panjim", "mid"], ["Zostel Goa Anjuna", "Anjuna", "budget"], ["Simrose", "Agonda", "upscale"]],
  manali: [["The Himalayan", "Manali", "upscale"], ["Span Resort and Spa", "Manali", "luxury"], ["Johnson Lodge", "Manali", "mid"], ["Zostel Manali", "Old Manali", "budget"]],
  jaipur: [["Rambagh Palace", "Jaipur", "luxury"], ["Samode Haveli", "Old City", "upscale"], ["Hotel Pearl Palace", "Jaipur", "mid"], ["Zostel Jaipur", "Jaipur", "budget"]],
  rishikesh: [["Aloha on the Ganges", "Tapovan", "upscale"], ["Ananda in the Himalayas", "Narendra Nagar", "luxury"], ["Divine Resort Rishikesh", "Laxman Jhula", "mid"], ["Zostel Rishikesh", "Tapovan", "budget"]],
  udaipur: [["Taj Lake Palace", "Lake Pichola", "luxury"], ["Jagat Niwas Palace", "Old City", "mid"], ["Hotel Udai Kothi", "Hanuman Ghat", "upscale"], ["Zostel Udaipur", "Old City", "budget"]],
  varanasi: [["BrijRama Palace", "Darbhanga Ghat", "luxury"], ["Taj Ganges", "Nadesar", "upscale"], ["Hotel Ganges View", "Assi Ghat", "mid"], ["Zostel Varanasi", "Varanasi", "budget"]],
  ladakh: [["The Grand Dragon Ladakh", "Leh", "upscale"], ["The Zen Ladakh", "Leh", "upscale"], ["Zostel Leh", "Leh", "budget"]],
  andaman: [["Taj Exotica Resort & Spa Andamans", "Havelock", "luxury"], ["Barefoot at Havelock", "Havelock", "upscale"], ["SeaShell Port Blair", "Port Blair", "mid"]],
  darjeeling: [["Mayfair Hill Resort", "Darjeeling", "luxury"], ["Windamere Hotel", "Observatory Hill", "upscale"], ["Dekeling Hotel", "Darjeeling", "mid"]],
  coorg: [["Evolve Back Coorg", "Siddapur", "luxury"], ["Taj Madikeri Resort & Spa", "Madikeri", "luxury"], ["Coorg Wilderness Resort", "Madikeri", "upscale"], ["Zostel Coorg", "Madikeri", "budget"]],
  hampi: [["Evolve Back Hampi", "Kamalapura", "luxury"], ["Hyatt Place Hampi", "Hosapete", "upscale"], ["Gopi Guest House", "Hampi Bazaar", "budget"]],
  pondicherry: [["Palais de Mahe", "White Town", "upscale"], ["Le Dupleix", "White Town", "upscale"], ["The Promenade", "White Town", "mid"], ["Zostel Pondicherry", "Puducherry", "budget"]],
  meghalaya: [["Ri Kynjai Serenity by the Lake", "Umiam", "luxury"], ["Hotel Polo Towers Shillong", "Shillong", "mid"], ["Zostel Shillong", "Shillong", "budget"]],
  bali: [["Four Seasons Resort Bali at Sayan", "Ubud", "luxury"], ["COMO Uma Canggu", "Canggu", "upscale"], ["Alila Villas Uluwatu", "Uluwatu", "luxury"], ["W Bali Seminyak", "Seminyak", "luxury"]],
  dubai: [["Atlantis The Palm", "Palm Jumeirah", "luxury"], ["Address Downtown", "Downtown", "luxury"], ["XVA Art Hotel", "Al Fahidi", "mid"], ["Rove Downtown", "Downtown", "mid"]],
  phuket: [["The Slate Phuket", "Nai Yang", "upscale"], ["Rayavadee Resort", "Railay", "luxury"], ["Lub d Phuket Patong", "Patong", "budget"]],
  vietnam: [["Sofitel Legend Metropole Hanoi", "Hoan Kiem", "luxury"], ["La Siesta Classic Ma May", "Old Quarter", "mid"], ["Hotel de l'Opera Hanoi", "Hoan Kiem", "upscale"]],
  singapore: [["Marina Bay Sands", "Marina Bay", "luxury"], ["Raffles Hotel Singapore", "City Hall", "luxury"], ["The Pod Boutique Capsule Hotel", "Bugis", "budget"]],
  srilanka: [["Cinnamon Grand Colombo", "Colombo", "upscale"], ["Amangalla", "Galle Fort", "luxury"], ["98 Acres Resort Ella", "Ella", "upscale"]],
  maldives: [["Kurumba Maldives", "North Malé Atoll", "luxury"], ["Arena Beach Hotel", "Maafushi", "mid"], ["Hard Rock Hotel Maldives", "South Malé Atoll", "luxury"]],
  nepal: [["Dwarika's Hotel", "Kathmandu", "luxury"], ["Kathmandu Guest House", "Thamel", "mid"], ["Temple Tree Resort Pokhara", "Pokhara", "upscale"]],
  bhutan: [["Taj Tashi Thimphu", "Thimphu", "luxury"], ["Hotel Druk Thimphu", "Thimphu", "upscale"], ["Zhiwaling Heritage Hotel", "Paro", "luxury"]],
  japan: [["Park Hyatt Tokyo", "Shinjuku", "luxury"], ["Hotel Gracery Shinjuku", "Shinjuku", "mid"], ["Piece Hostel Sanjo", "Kyoto", "budget"], ["The Ritz-Carlton Kyoto", "Kyoto", "luxury"]],
  istanbul: [["Pera Palace Hotel", "Beyoğlu", "upscale"], ["Sultanhan Hotel", "Sultanahmet", "mid"], ["Museum Hotel", "Uçhisar", "luxury"], ["Cheers Hostel Istanbul", "Sultanahmet", "budget"]],
  switzerland: [["Victoria-Jungfrau Grand Hotel & Spa", "Interlaken", "luxury"], ["Hotel Interlaken", "Interlaken", "upscale"], ["Balmers Hostel", "Interlaken", "budget"], ["Hotel Schweizerhof Luzern", "Lucerne", "luxury"]],
};

const words = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
  .filter((w) => w && !["the", "hotel", "resort", "and", "spa", "by", "at", "on", "of"].includes(w));
const nameOk = (ours: string, google: string) => { const g = new Set(words(google)), o = words(ours); return o.filter((w) => g.has(w)).length / Math.max(1, o.length) >= 0.6; };
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180, x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};

// Gentle pacing; on Google's per-minute limit (429) wait a minute and retry.
const slow = async <T>(f: () => Promise<T>, tries = 3): Promise<T> => {
  await new Promise((r) => setTimeout(r, 1500));
  try { return await f(); } catch (e) {
    if (tries > 1 && /429/.test((e as Error).message)) { console.log("  (rate limited, waiting 60 s)"); await new Promise((r) => setTimeout(r, 60_000)); return slow(f, tries - 1); }
    throw e;
  }
};
if (!placesEnabled) { console.error("Set GOOGLE_MAPS_API_KEY in server/.env first."); process.exit(1); }
const only = process.argv.slice(2);
const out: Record<string, RealHotel[]> = { ...REAL_HOTELS };
for (const [dest, list] of Object.entries(CANDIDATES)) {
  if (only.length && !only.includes(dest)) continue;
  const d = DESTINATIONS.find((x) => x.id === dest)!, P = PLACES[dest];
  const anchors = [P.arrival!, ...Object.values(P.areas), ...Object.values(P.stops)];
  console.log(`\n${d.name}`);
  const kept: RealHotel[] = [];
  for (const [name, area, tier] of list) {
    const [g] = await slow(() => searchHotel(`${name}, ${area}, ${d.country}`));
    const loc = g?.location && { lat: g.location.latitude, lng: g.location.longitude };
    const dist = loc ? Math.min(...anchors.map((a) => km(a, loc))) : Infinity;
    const ok = !!g && nameOk(name, g.displayName?.text ?? "") && dist <= 60;
    console.log(`  ${ok ? "KEPT    " : "REJECTED"} ${name}  →  ${g ? `${g.displayName?.text} | ${g.formattedAddress} | ${Math.round(dist)} km from trip points | ${g.googleMapsUri}` : "no result"}`);
    // Same property keeps its id across runs, so saved trips and votes keep pointing at it.
    const prev = REAL_HOTELS[dest] ?? [], used = new Set([...prev, ...kept].map((h) => h.id));
    let n = 1; while (used.has(`r${n}`)) n++;
    if (ok) kept.push({ id: prev.find((h) => h.placeId === g!.id)?.id ?? `r${n}`, placeId: g!.id, name, area, tier });
  }
  if (kept.length >= 3) out[dest] = kept; // a deck needs a few real options; otherwise keep the sample hotels
  else console.log(`  → fewer than 3 verified, ${d.name} keeps its sample hotels`);
}
const file = new URL("../lib/realHotels.ts", import.meta.url);
const src = readFileSync(file, "utf8");
writeFileSync(file, src.slice(0, src.indexOf("export const REAL_HOTELS")) + `export const REAL_HOTELS: Record<string, RealHotel[]> = ${JSON.stringify(out, null, 2)};\n`);
console.log(`\nWrote ${Object.values(out).flat().length} hotels for ${Object.keys(out).length} destinations to lib/realHotels.ts`);
