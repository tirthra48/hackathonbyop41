// Day-by-day weather from Open-Meteo (no key). Within its 16-day forecast window: the forecast. Further ahead:
// the same dates last year, labelled "typical" (a guide, not a forecast).
// shortcut: Open-Meteo's free API is for non-commercial use; take their paid plan (or another provider) before charging users.
import type { Plan } from "./ai.ts";
import type { Destination } from "./data.ts";

export type DayWx = { date: string; max: number; min: number; wet: boolean; rain: string; code: number };
export type TripWx = { kind: "forecast" | "typical"; days: DayWx[] };

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const at = (iso: string, plus = 0, years = 0) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y + years, m - 1, d + plus); };

export async function tripWeather(lat: number, lng: number, start: string, days: number, today = new Date()): Promise<TripWx | null> {
  const end = ymd(at(start, days - 1)), horizon = ymd(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 15));
  const forecast = start >= ymd(today) && end <= horizon;
  const [s, e] = forecast ? [start, end] : [ymd(at(start, 0, -1)), ymd(at(start, days - 1, -1))];
  if (!forecast && e >= ymd(today)) return null; // last year's dates not over yet (trip under a year away but past the forecast window can't happen; guard anyway)
  const base = forecast ? "https://api.open-meteo.com/v1/forecast" : "https://archive-api.open-meteo.com/v1/archive";
  const rain = forecast ? "precipitation_probability_max" : "precipitation_sum";
  try {
    const r = await fetch(`${base}?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&daily=temperature_2m_max,temperature_2m_min,${rain},weather_code&timezone=auto&start_date=${s}&end_date=${e}`);
    if (!r.ok) return null;
    const j = (await r.json()) as { daily: { temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[]; precipitation_probability_max?: number[]; precipitation_sum?: number[] } };
    const d = j.daily;
    return {
      kind: forecast ? "forecast" : "typical",
      days: d.temperature_2m_max.map((max, i) => {
        const p = forecast ? d.precipitation_probability_max![i] ?? 0 : d.precipitation_sum![i] ?? 0;
        return { date: ymd(at(start, i)), max: Math.round(max), min: Math.round(d.temperature_2m_min[i]), code: d.weather_code[i], wet: forecast ? p >= 40 : p >= 2, rain: forecast ? `${p}% rain` : p >= 0.5 ? `${Math.round(p)} mm rain` : "dry" };
      }),
    };
  } catch { return null; }
}

// WMO weather codes → a short label and icon.
export const sky = (c: number): [string, string] =>
  c === 0 ? ["☀️", "Clear"] : c <= 3 ? ["⛅", "Partly cloudy"] : c <= 48 ? ["🌫️", "Fog"] : c <= 67 ? ["🌧️", "Rain"] : c <= 77 ? ["❄️", "Snow"] : c <= 82 ? ["🌦️", "Showers"] : ["⛈️", "Thunderstorms"];

// Packing list from the weather (when known) and the trip itself: activities, terrain, country.
export function packing(dest: Destination, plan: Plan, wx: TripWx | null): string[] {
  const titles = plan.days.flatMap((d) => d.slots.map((s) => s.title.toLowerCase())).join(" | ");
  const tags = new Set([...dest.tags, ...dest.activities.filter((a) => titles.includes(a.title.toLowerCase())).map((a) => a.tag)]);
  const lo = wx ? Math.min(...wx.days.map((d) => d.min)) : null, hi = wx ? Math.max(...wx.days.map((d) => d.max)) : null;
  const list = ["ID and booking confirmations", "Phone charger and power bank", "Personal medicines and a small first-aid kit"];
  if (dest.country && dest.country !== "India") list.push("Passport, visa and travel insurance", "Card or currency for abroad, and a plug adapter");
  if (lo != null && lo < 3) list.push("Thermals, gloves and a warm hat");
  if (lo != null && lo < 14) list.push("Warm jacket and layers for the evenings");
  if (hi != null && hi >= 30) list.push("Light cotton clothes, sunscreen, sunglasses and a cap");
  if (wx?.days.some((d) => d.wet)) list.push("Umbrella or rain jacket, and quick-dry shoes");
  if (wx?.days.some((d) => d.code >= 71 && d.code <= 77)) list.push("Waterproof boots for snow");
  if (tags.has("beach")) list.push("Swimwear, flip-flops and a beach towel");
  if (tags.has("mountains") || tags.has("adventure") || tags.has("nature")) list.push("Comfortable walking shoes and a daypack");
  if (tags.has("culture")) list.push("Clothes that cover shoulders and knees for temples and monuments");
  if (!wx) list.push("Check the weather closer to the trip: add a start date to see it here");
  return list;
}
