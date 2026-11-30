import { jsPDF } from "jspdf";
import { travelText, type Plan } from "./ai.ts";
import type { Destination, Hotel } from "./data.ts";

// Itinerary PDF for sharing. Takes only trip-level data: no budgets, member names or emails.
export type PdfTrip = { name: string; start: string; days: number; travellers: number; dest: Destination; hotel: Hotel; plan: Plan };

// The built-in PDF fonts only cover Latin-1, so ₹ becomes "Rs" and anything else unprintable is dropped.
const clean = (s: string) => s.replace(/₹/g, "Rs ").normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E·×]/g, "");
const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-IN")}`;
const day = (iso: string, plus: number) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00"); d.setDate(d.getDate() + plus);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

export function itineraryPdf(t: PdfTrip): jsPDF {
  const { plan, dest, hotel } = t, b = plan.breakdown;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = 595, H = 842, M = 50, R = W - M;
  let y = M;
  const room = (h: number) => { if (y + h > H - 60) { doc.addPage(); y = M; } };
  const font = (size: number, style: "normal" | "bold" = "normal", gray = 20) => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(gray); };
  const para = (text: string, size: number, style: "normal" | "bold" = "normal", gray = 20, x = M, w = R - M) => {
    font(size, style, gray);
    const lines = doc.splitTextToSize(clean(text), w) as string[];
    room(lines.length * size * 1.3);
    doc.text(lines, x, y + size); y += lines.length * size * 1.3;
  };

  para("WANDRLY · TRIP ITINERARY", 9, "bold", 110);
  y += 4;
  para(t.name || `Trip to ${dest.name}`, 24, "bold");
  const dates = t.start ? `${day(t.start, 0)} to ${day(t.start, t.days - 1)}` : "Dates not set";
  para(`${dest.name}${dest.country ? `, ${dest.country}` : ""} · ${t.days} days · ${dates} · ${t.travellers} ${t.travellers === 1 ? "traveller" : "travellers"}`, 11, "normal", 60);
  para(`Stay: ${hotel.name}, ${hotel.area} · ${plan.nights} ${plan.nights === 1 ? "night" : "nights"} at about ${rs(hotel.rate)} per room per night${plan.rooms ? `, ${plan.rooms} ${plan.rooms === 1 ? "room" : "rooms"} for ${plan.travellers}` : ""} (sample rate)`, 11, "normal", 60);
  para(`Estimated cost: about ${rs(plan.total)} per person`, 12, "bold");
  y += 10;

  for (const d of plan.days) {
    room(60);
    doc.setDrawColor(200); doc.line(M, y, R, y); y += 8;
    para(`Day ${d.n}${t.start ? ` · ${day(t.start, d.n - 1)}` : ""}`, 13, "bold");
    for (const s of d.slots) {
      font(10.5);
      const lines = doc.splitTextToSize(clean(s.title + (s.suggested ? " (suggested free idea)" : "")), R - M - 160) as string[];
      room(lines.length * 14 + 4);
      font(10.5, "bold", 90); doc.text(s.time, M, y + 11);
      font(10.5); doc.text(lines, M + 80, y + 11);
      font(10.5, "normal", 90); doc.text(s.cost ? rs(s.cost) : "Free", R, y + 11, { align: "right" });
      y += lines.length * 14 + 4;
    }
    if (d.travel) para(travelText(d.travel), 9.5, "normal", 110, M + 80, R - M - 80);
    para(`Food to try: ${d.meal}`, 9.5, "normal", 110, M + 80, R - M - 80);
    y += 8;
  }

  room(150);
  doc.setDrawColor(200); doc.line(M, y, R, y); y += 8;
  para("Estimated cost per person", 13, "bold");
  const rows: [string, number][] = [["Stay", b.stay], ["Return travel", b.travel], ["Meals", b.food], ["Local transport", b.local], ["Activities", b.activities], ["Buffer (10% of daily spend)", b.buffer]];
  for (const [label, v] of rows) { room(16); font(10.5); doc.text(label, M, y + 11); doc.text(rs(v), R, y + 11, { align: "right" }); y += 16; }
  room(20); font(11, "bold"); doc.text("Total", M, y + 12); doc.text(rs(plan.total), R, y + 12, { align: "right" }); y += 26;
  para("Indicative estimates, not live prices or availability. Hotels are sample data. Return travel is a lump-sum estimate from a major Indian city; no flights or routes are booked. Made with Wandrly.", 8.5, "normal", 110);

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) { doc.setPage(i); font(8, "normal", 130); doc.text(`Page ${i} of ${pages}`, R, H - 30, { align: "right" }); }
  return doc;
}
