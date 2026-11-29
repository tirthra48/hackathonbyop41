"use client";
import { useState } from "react";
import { copyText, encode, summaryText, Shared } from "@/lib/share";
import { findDestination, hotelsFor } from "@/lib/data";
import { average } from "@/lib/trip";
import { Btn } from "../fx";
import { Heading, StepProps } from "./steps";

export default function Share({ trip, go, remote }: StepProps) {
  const [msg, setMsg] = useState("");
  const dest = findDestination(trip.dest);
  const hotel = hotelsFor(dest).find((h) => h.id === trip.hotel) ?? hotelsFor(dest)[0];
  // Deliberately no per-member budgets or names: only the group average (once it may be shown) and a head count.
  const b = remote ? remote.view.budget.average ?? 0 : average(trip);
  const s: Shared = { n: trip.name, d: dest.name, h: hotel.id, p: trip.prefs, k: trip.days, b, m: trip.members.length, s: trip.start };
  const path = `/trip?d=${encode(s)}`;
  const url = location.origin + path;
  const text = summaryText(s, url);
  return (
    <section>
      <Heading kicker="Step · Share" title="Send it to the group" sub="Links open a read-only plan. Individual budgets are never included." />
      <div className="mx-auto max-w-xl space-y-5">
        <p className="glass rounded-xl p-5 text-sm leading-relaxed">{text}</p>
        <div className="flex flex-wrap gap-3">
          <Btn href={`https://wa.me/?text=${encodeURIComponent(text)}`} className="!bg-[#1f7a4d] !text-white">Share on WhatsApp</Btn>
          <Btn kind="glass" onClick={async () => setMsg((await copyText(url)) ? "Summary link copied!" : "Couldn't copy — open the link and copy it from the address bar.")}>Copy summary link</Btn>
          <Btn kind="ghost" href={path}>Open read-only view</Btn>
          <Btn kind="ghost" href={`${path}&print=1`}>Print view</Btn>
        </div>
        <p role="status" aria-live="polite" className="min-h-5 text-sm text-gold">{msg}</p>
        <p className="text-xs text-muted">The link works on this same hosted app: it carries trip choices only, and the plan is rebuilt from them.</p>
        <div className="pt-4 text-center">{(!remote || remote.view.isHost) && <Btn onClick={() => go("recap")}>Next: relive the trip</Btn>}</div>
      </div>
    </section>
  );
}
