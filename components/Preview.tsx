"use client";
import { useState } from "react";
import { generatePlan } from "@/lib/ai";
import { findDestination, inr, HOTELS } from "@/lib/data";
import { CostBreakdown, DayCard, TripMap, mapStops } from "./plan/Itinerary";

// The real itinerary pieces, fed a sample trip: Manali, Snowpeak Lodge, 4 days, ₹30,000 cap.
const dest = findDestination("Manali"), hotel = HOTELS.manali[0]; // the fixed sample hotel: no live Google calls on the landing page
const plan = generatePlan(dest, hotel, 30000, ["mountains", "adventure"], 4, 1);
const { stops, marks } = mapStops(plan, dest, hotel);
const pinOf = (key: string) => stops.find((x) => x.key === key)?.n;

export default function Preview() {
  const [active, setActive] = useState("");
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">Day by day</p>
        <ol className="space-y-4">{plan.days.slice(0, 2).map((d) => <DayCard key={d.n} {...{ d, dest, pinOf, active }} />)}</ol>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">Trip map</p>
        <TripMap marks={marks(0)} stops={stops} day={0} onPick={(s) => setActive(s.key)} />
        <p className="mt-2 text-xs text-muted">Numbered pins follow the plan; H marks the hotel area.</p>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">What it costs</p>
        <CostBreakdown plan={plan} hotel={hotel} />
        <p className="mt-2 text-sm">Fits the {inr(plan.budget)} cap with {inr(plan.budget - plan.total)} to spare.</p>
      </div>
    </div>
  );
}
