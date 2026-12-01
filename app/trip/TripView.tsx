"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ItineraryView } from "@/components/plan/Itinerary";
import { Btn } from "@/components/fx";
import { APP_NAME } from "@/lib/config";
import { inr } from "@/lib/data";
import { decode, fmtDate, resolve } from "@/lib/share";

// Read-only summary + print view. Built only from the link: it has the group average, never individual budgets.
export default function TripView() {
  const sp = useSearchParams();
  const s = decode(sp.get("d"));
  const print = sp.get("print") === "1";
  useEffect(() => { if (print && s) { const t = setTimeout(() => window.print(), 600); return () => clearTimeout(t); } }, [print, s]);

  if (!s) return (
    <main id="main" className="mx-auto max-w-md p-10 text-center">
      <h1 role="alert" className="font-serif text-4xl">This link doesn’t look right</h1>
      <p className="mt-3 text-muted">The shared plan couldn’t be read. Ask for a fresh link, or plan your own.</p>
      <Btn className="mt-6" href="/plan">Plan a trip</Btn>
    </main>
  );
  const { dest, hotel, plan } = resolve(s);
  return (
    <main id="main" className="print-area mx-auto max-w-5xl px-5 py-10">
      <div className="no-print mb-8 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl">{APP_NAME}</Link>
        <div className="flex gap-2"><Btn kind="glass" onClick={() => window.print()}>🖨 Print</Btn><Btn href="/plan?mode=group">Plan your own</Btn></div>
      </div>
      <p className="text-sm uppercase tracking-widest text-muted">Read-only trip plan · {APP_NAME}</p>
      <h1 className="mt-1 font-serif text-5xl">{s.n || `Trip to ${dest.name}`}</h1>
      <p className="mt-2 text-lg text-muted">{dest.name} · {s.k} days · {fmtDate(s.s)} · {s.m} {s.m === 1 ? "traveller" : "travellers"}</p>
      <p className="mt-1 text-muted">Stay: {hotel.name}, {hotel.area}{s.b > 0 && <> · Group average budget: {inr(s.b)} per person</>}</p>
      <p className="mt-1 text-xs text-muted">Costs are indicative estimates, not live prices. Hotel details are sample data.</p>
      <div className="mt-8"><ItineraryView plan={plan} dest={dest} hotel={hotel} budgetLabel={s.m > 1 ? "group average budget" : "budget"} trip={{ start: s.s, travellers: s.m }} /></div>
    </main>
  );
}
