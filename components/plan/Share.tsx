"use client";
import { useEffect, useState } from "react";
import { generatePlan } from "@/lib/ai";
import { copyText, encode, fmtDate, Shared } from "@/lib/share";
import { findDestination, findHotel, hotelsFor, inr } from "@/lib/data";
import { average } from "@/lib/trip";
import credits from "@/lib/photo-credits.json";
import { Btn } from "../fx";
import { Heading, StepProps, soloCap } from "./steps";

// The destination's licensed photo from the app's own files, as a JPEG data URL for the PDF cover. None → plain header.
async function cover(id: string, src: string) {
  const credit = (credits as Record<string, { author: string; license: string }>)[id];
  if (!credit) return undefined;
  try {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"), w = Math.min(1200, img.naturalWidth); // enough for A4 width, keeps the file small
    c.width = w; c.height = Math.round((img.naturalHeight * w) / img.naturalWidth);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL("image/jpeg", 0.82), w: c.width, h: c.height, credit: `${credit.author || "Unknown author"}, ${credit.license} (Wikimedia Commons)` };
  } catch { return undefined; }
}

export default function Share({ trip, go, remote }: StepProps) {
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const dest = findDestination(trip.dest);
  const hotel = findHotel(dest, trip.hotel);
  // Deliberately no per-member budgets or names: only the group average (once it may be shown) and a head count.
  const b = remote ? remote.view.budget.average ?? 0 : average(trip);
  const s: Shared = { n: trip.name, d: dest.name, h: hotel.id, p: trip.prefs, k: trip.days, b, m: trip.members.length, s: trip.start };
  const path = `/trip?d=${encode(s)}`;
  // Same plan the itinerary step shows: the saved one (with Claude's suggestions) when connected.
  const plan = remote?.view.trip.itinerary ?? generatePlan(dest, hotel, trip.mode === "solo" ? soloCap(trip, remote) : b, trip.prefs, trip.days, trip.members.length);
  const title = trip.name || `Trip to ${dest.name}`;
  const fname = `${title.replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "") || "Wandrly-trip"}.pdf`;
  const canShare = !!file && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

  // Build the PDF ahead of the click: navigator.share must run straight from the tap, with the file ready.
  const key = JSON.stringify([plan, trip.name, trip.start, trip.members.length]);
  useEffect(() => {
    let alive = true;
    Promise.all([import("@/lib/pdf"), cover(dest.id, dest.photo)]).then(([{ itineraryPdf }, c]) => {
      const blob = itineraryPdf({ name: trip.name, start: trip.start, days: trip.days, travellers: trip.members.length, dest, hotel, plan, cover: c }).output("blob");
      if (alive) setFile(new File([blob], fname, { type: "application/pdf" }));
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => { if (!file) return; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u); }, [file]);

  const share = async () => {
    try { await navigator.share({ files: [file!], title, text: `${title}: ${dest.name}, ${trip.days} days. Itinerary attached.` }); setMsg(""); }
    catch (e) { if ((e as Error).name !== "AbortError") setMsg("Sharing didn't work on this device. Use Download PDF and attach it instead."); }
  };
  const copy = async () => setMsg((await copyText(location.origin + path)) ? "Itinerary link copied." : "Couldn't copy. Open the read-only view and copy it from the address bar.");

  return (
    <section>
      <Heading kicker="Step · Share" title="Share your itinerary" sub="A PDF with the destination, dates, stay, daily plan and estimated costs. Individual budgets and member details are never included." />
      <div className="mx-auto max-w-xl min-w-0 space-y-5">
        <div className="glass rounded-xl p-5 text-sm leading-relaxed break-words">
          <p className="font-serif text-xl">{title}</p>
          <p className="mt-1 text-muted">{dest.name} · {trip.days} days · {fmtDate(trip.start)}</p>
          <p className="mt-1">Stay: {hotel.name}, {hotel.area}</p>
          <p className="mt-1">About <b>{inr(plan.total)}</b> per person (estimate)</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {canShare && <Btn onClick={share}>Share itinerary PDF</Btn>}
          {url ? <a href={url} download={fname} className={`inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold ${canShare ? "border border-cream/30 hover:bg-cream/5" : "btn-sun"}`}>Download PDF</a>
            : <Btn disabled kind="ghost">Preparing PDF…</Btn>}
          <Btn kind="ghost" onClick={copy}>Copy itinerary link</Btn>
        </div>
        <p role="status" aria-live="polite" className="min-h-5 text-sm text-gold">{msg}</p>
        <p className="text-xs text-muted">{canShare ? "Share opens your phone's share menu, so you can pick WhatsApp. " : "To send it on WhatsApp, download the PDF and attach it. "}
          The link opens a <a className="underline" href={path}>read-only view</a> (<a className="underline" href={`${path}&print=1`}>print</a>) on this app.</p>
        <div className="pt-4 text-center">{(!remote || remote.view.isHost) && <Btn onClick={() => go("recap")}>Next: relive the trip</Btn>}</div>
      </div>
    </section>
  );
}
