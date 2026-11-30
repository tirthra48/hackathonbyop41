import { jsPDF } from "jspdf";
import { LOGISTICS, travelText, type Plan } from "./ai.ts";
import type { Destination, Hotel } from "./data.ts";
import { PLACES } from "./places.ts";

// Itinerary PDF in a travel-guide style. Takes only trip-level data: no budgets, member names or emails.
// cover: the destination's licensed photo, read from the app's own files (works offline), with its credit.
export type PdfTrip = {
  name: string; start: string; days: number; travellers: number; dest: Destination; hotel: Hotel; plan: Plan;
  cover?: { data: string; w: number; h: number; credit: string };
};

// The built-in PDF fonts only cover Latin-1, so ₹ becomes "Rs" and anything else unprintable is dropped.
const clean = (s: string) => s.replace(/₹/g, "Rs ").normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E·×]/g, "");
const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-IN")}`;
const day = (iso: string, plus: number, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number); // local calendar date: no timezone shift
  return new Date(y, m - 1, d + plus).toLocaleDateString("en-GB", opts);
};
const ACCENT: [number, number, number] = [164, 82, 44]; // the app's terracotta
const INK = 29, MUTED = 100;

export function itineraryPdf(t: PdfTrip): jsPDF {
  const { plan, dest, hotel } = t, b = plan.breakdown, stops = PLACES[dest.id]?.stops ?? {};
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = 595, H = 842, M = 48, R = W - M, BOTTOM = H - 56;
  let y = M;
  const font = (size: number, style: "normal" | "bold" | "italic" = "normal", gray = INK) => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(gray); };
  const accent = () => { doc.setTextColor(...ACCENT); };
  const wrap = (text: string, w: number) => doc.splitTextToSize(clean(text), w) as string[];
  const room = (h: number) => { if (y + h > BOTTOM) { doc.addPage(); y = M; return true; } return false; };
  const title = t.name || `Trip to ${dest.name}`;
  const dates = t.start ? `${day(t.start, 0)} - ${day(t.start, t.days - 1)}` : "Dates not set";

  // Header: cover photo (cropped to fill, never stretched) or an accent band; then the trip title block.
  const band = t.cover ? 230 : 120;
  if (t.cover) {
    const s = Math.max(W / t.cover.w, band / t.cover.h), iw = t.cover.w * s, ih = t.cover.h * s;
    doc.saveGraphicsState(); doc.rect(0, 0, W, band, null); doc.clip(); doc.discardPath(); // path only (no paint), so the photo is cropped to the band
    doc.addImage(t.cover.data, "JPEG", (W - iw) / 2, (band - ih) / 2, iw, ih);
    doc.restoreGraphicsState();
    font(7, "normal", 90); doc.text(wrap(`Cover: ${t.cover.credit}`, R - M), M, band + 10);
  } else { doc.setFillColor(...ACCENT); doc.rect(0, 0, W, band, "F"); }
  y = band + (t.cover ? 34 : 30);
  font(9, "bold"); accent(); doc.text("WANDRLY TRAVEL GUIDE", M, y);
  font(26, "bold"); const tl = wrap(title, R - M); doc.text(tl, M, y + 28); y += 28 + (tl.length - 1) * 30;
  font(12, "normal", MUTED); doc.text(wrap(`${dest.name}${dest.country ? `, ${dest.country}` : ""}`, R - M), M, y + 20); y += 36;

  // At a glance: dates, stay, estimate.
  const cols: [string, string, string][] = [
    ["WHEN", dates, `${t.days} days · ${t.travellers} ${t.travellers === 1 ? "traveller" : "travellers"}`],
    ["STAY", hotel.name, `${hotel.area} · ${plan.nights} ${plan.nights === 1 ? "night" : "nights"}${plan.rooms ? ` · ${plan.rooms} ${plan.rooms === 1 ? "room" : "rooms"}` : ""}`],
    ["ESTIMATED COST", `${rs(plan.total)} per person`, "Indicative, not live prices"],
  ];
  doc.setDrawColor(225); doc.setFillColor(250, 247, 241); doc.roundedRect(M, y, R - M, 64, 6, 6, "FD");
  const cw = (R - M) / 3;
  cols.forEach(([k, v, sub], i) => {
    const x = M + 12 + i * cw;
    font(7.5, "bold"); accent(); doc.text(k, x, y + 17);
    font(10.5, "bold"); doc.text(wrap(v, cw - 18)[0], x, y + 33);
    font(8.5, "normal", MUTED); doc.text(wrap(sub, cw - 18)[0], x, y + 48);
  });
  y += 88;

  // Days: an area heading, the day's travel estimate, then a timeline of the plan's rows in order.
  const TX = M + 74; // timeline x; times sit to the left, details to the right
  for (const d of plan.days) {
    const area = d.slots.map((s) => stops[s.title]?.place).find(Boolean);
    const head = d.n === 1 ? "Arrival and settling in" : area ? `Around ${area}` : d.theme;
    room(96);
    font(8.5, "bold"); accent(); doc.text(clean(`DAY ${d.n}${t.start ? `  ·  ${day(t.start, d.n - 1, { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}` : ""}`), M, y + 10);
    font(16, "bold"); const hl = wrap(head, R - M); doc.text(hl, M, y + 30); y += 30 + (hl.length - 1) * 19;
    if (d.travel) { font(8.5, "italic", MUTED); const tr = wrap(travelText(d.travel), R - M); doc.text(tr, M, y + 14); y += tr.length * 11 + 4; }
    y += 12;
    d.slots.forEach((s, i) => {
      const logistics = LOGISTICS.test(s.title), transfer = s.title.startsWith("Transfer to");
      const label = s.title + (s.suggested ? " (suggested free idea)" : "");
      font(10.5, transfer ? "italic" : logistics ? "normal" : "bold", logistics ? MUTED : INK);
      const lines = wrap(label, R - TX - 80), h = lines.length * 13.5 + 10;
      if (room(h)) { font(8, "bold"); accent(); doc.text(clean(`DAY ${d.n} (continued)`), M, y + 10); y += 22; font(10.5, transfer ? "italic" : logistics ? "normal" : "bold", logistics ? MUTED : INK); }
      // timeline: line to the next row, dot for this one
      doc.setDrawColor(...ACCENT); doc.setLineWidth(1);
      if (i < d.slots.length - 1) doc.line(TX, y + 6, TX, y + h + 2);
      if (logistics) { doc.setFillColor(255, 255, 255); doc.circle(TX, y + 6, 3.2, "FD"); } else { doc.setFillColor(...ACCENT); doc.circle(TX, y + 6, 3.6, "F"); }
      doc.text(lines, TX + 14, y + 10);
      font(9, "bold", MUTED); doc.text(clean(s.time), M, y + 10);
      if (!logistics) { font(9.5, "normal", MUTED); doc.text(s.cost ? rs(s.cost) : "Free", R, y + 10, { align: "right" }); }
      y += h;
    });
    font(9, "normal", MUTED); const ml = wrap(`Food to try: ${d.meal}`, R - TX - 14); room(ml.length * 12 + 18); doc.text(ml, TX + 14, y + 6); y += ml.length * 12 + 22;
  }

  // Compact cost summary.
  const rows: [string, number][] = [["Stay", b.stay], ["Return travel", b.travel], ["Meals", b.food], ["Local transport", b.local], ["Activities", b.activities], ["Buffer (10% of daily spend)", b.buffer]];
  room(rows.length * 16 + 92);
  font(14, "bold"); doc.text("Cost per person (estimate)", M, y + 14); y += 26;
  doc.setDrawColor(225); doc.setFillColor(250, 247, 241); doc.roundedRect(M, y, R - M, rows.length * 16 + 38, 6, 6, "FD");
  let cy = y + 18;
  for (const [k, v] of rows) { font(10, "normal"); doc.text(k, M + 14, cy); doc.text(rs(v), R - 14, cy, { align: "right" }); cy += 16; }
  doc.setDrawColor(...ACCENT); doc.line(M + 14, cy - 8, R - 14, cy - 8);
  font(11, "bold"); doc.text("Total", M + 14, cy + 8); accent(); doc.text(rs(plan.total), R - 14, cy + 8, { align: "right" });
  y = cy + 30;
  font(8, "normal", MUTED);
  const note = wrap("Indicative estimates, not live prices or availability. Stay uses a planning rate for the hotel's tier (real hotels) or a sample rate. Return travel is a lump sum from a major Indian city; nothing is booked. Travel times are estimates from straight-line distance.", R - M);
  room(note.length * 10); doc.text(note, M, y); y += note.length * 10;

  // Footer on every page.
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...ACCENT); doc.setLineWidth(0.6); doc.line(M, H - 40, R, H - 40);
    font(8, "normal", 120); doc.text(clean(`Wandrly · ${title}`).slice(0, 80), M, H - 26); doc.text(`Page ${i} of ${pages}`, R, H - 26, { align: "right" });
  }
  return doc;
}
