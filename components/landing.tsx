import Image from "next/image";
import Link from "next/link";
import { APP_NAME, GROUP_HREF, HERO_PHOTO, SOLO_HREF } from "@/lib/config";
import { generatePlan } from "@/lib/ai";
import { findDestination, estimate, hotelsFor, inr, seasonLabel } from "@/lib/data";
import { Reveal } from "./fx";
import credits from "@/lib/photo-credits.json";
import Preview from "./Preview";

const press = "transition duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98]";

export function Hero() {
  return (
    <section aria-label="Start planning" className="bg-ink">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="font-serif text-2xl font-semibold">{APP_NAME}</Link>
        <nav className="flex gap-1 text-sm">
          <a href="#explore" className="rounded-full px-3 py-2 hover:bg-cream/5">Destinations</a>
          <a href="#preview" className="hidden rounded-full px-3 py-2 hover:bg-cream/5 sm:block">Sample trip</a>
        </nav>
      </header>
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-10 pt-4 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:pb-16 lg:pt-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-sun">Solo and group trips</p>
          <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">Find your next trip</h1>
          <p className="mt-4 max-w-md text-lg text-muted">Compare stays and plan every day around a budget you set.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={SOLO_HREF} className={`rounded-full bg-cream px-7 py-3.5 text-center font-semibold text-ink ${press}`}>Plan a solo trip</Link>
            <Link href={GROUP_HREF} className={`rounded-full border border-cream/30 px-7 py-3.5 text-center font-semibold hover:bg-cream/5 ${press}`}>Plan a group trip</Link>
          </div>
        </div>
        <Reveal>
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-cream/10">
              <Image src={HERO_PHOTO} alt="The Spiti River braiding across a wide valley floor below bare Himalayan peaks" fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-xs text-muted"><span className="font-semibold text-cream">Spiti Valley, Himachal Pradesh</span> · Photo {credits.hero.author}, <a className="underline" href={credits.hero.url}>{credits.hero.license}</a></figcaption>
          </figure>
        </Reveal>
      </div>
      <SampleStrip />
    </section>
  );
}

// Compact sample under the hero: the real planner's output for Manali, 4 days, solo, ₹30,000 cap.
function SampleStrip() {
  const dest = findDestination("manali"), plan = generatePlan(dest, hotelsFor(dest)[0], 30000, ["mountains", "adventure"], 4, 1);
  return (
    <div className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm"><span className="font-semibold">Sample itinerary</span> <span className="text-muted">· Manali · 4 days · solo · ₹30,000 cap</span></p>
          <a href="#preview" className="text-sm underline">See it on the map</a>
        </div>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {plan.days.map((d) => (
            <li key={d.n} className="min-w-0 border-t border-cream/15 pt-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-sun">Day {d.n}</p>
              <p className="mt-1 font-serif text-lg leading-snug">{d.theme}</p>
              <p className="mt-1 text-sm text-muted">{d.slots.map((x) => x.time).join(" · ")} · {inr(d.slots.reduce((a, x) => a + x.cost, 0))} in activities</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm">Total about <b>{inr(plan.total)}</b> per person, with {inr(plan.budget - plan.total)} to spare <span className="text-muted">(estimate)</span></p>
      </div>
    </div>
  );
}

const PICKS = [
  ["manali", "Snow at Solang Valley in winter, paragliding in spring, and slow café afternoons in Old Manali."],
  ["goa", "Quiet northern beaches like Mandrem, Portuguese-era lanes in Fontainhas and fish thalis in Panjim."],
  ["jaipur", "Amber Fort at sunrise, block-printing workshops and dal-baati inside the old walled city."],
] as const;

export const Explore = () => (
  <section id="explore" aria-labelledby="explore-h" className="mx-auto max-w-6xl border-t border-cream/15 px-5 py-20 sm:px-8 sm:py-28">
    <p className="text-sm font-semibold uppercase tracking-widest text-sun">Explore</p>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
      <h2 id="explore-h" className="max-w-2xl font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Three trips worth taking this year</h2>
      <Link href="/plan?mode=solo&new=1&start=surprise" className={`rounded-full bg-cream px-6 py-3 font-semibold text-ink ${press}`}>Help me find a destination</Link>
    </div>
    <ul className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
      {PICKS.map(([id, why]) => {
        const d = findDestination(id), days = d.days[0];
        return (
          <li key={id}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-cream/10">
              <Image src={d.photo} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-muted">{d.country} · Best {seasonLabel(d)}</p>
            <h3 className="mt-1 font-serif text-3xl font-semibold">{d.name}</h3>
            <p className="mt-2 text-muted">{why}</p>
            <p className="mt-2 text-sm">≈ {inr(estimate(d, days))} per person for {days} days <span className="text-muted">(estimate)</span></p>
          </li>
        );
      })}
    </ul>
  </section>
);

export const ProductPreview = () => (
  <section id="preview" aria-labelledby="preview-h" className="border-t border-cream/15 bg-panel/60">
    <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-sun">What you get</p>
      <h2 id="preview-h" className="mt-2 max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">A plan you can actually travel with</h2>
      <p className="mt-3 max-w-2xl text-muted">A real Wandrly plan for a sample trip: Manali, 4 days, solo, with a ₹30,000 cap.</p>
      <div className="mt-10"><Preview /></div>
    </div>
  </section>
);

export const FinalCta = () => (
  <section className="px-5 py-20 text-center sm:px-8">
    <h2 className="mx-auto max-w-2xl font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Where to next?</h2>
    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
      <Link href={SOLO_HREF} className={`rounded-full bg-cream px-7 py-3.5 font-semibold text-ink ${press}`}>Plan a solo trip</Link>
      <Link href={GROUP_HREF} className={`rounded-full border border-cream/30 px-7 py-3.5 font-semibold hover:bg-cream/5 ${press}`}>Plan a group trip</Link>
    </div>
  </section>
);

export const Footer = () => (
  <footer className="border-t border-cream/15 px-5 py-8 text-sm text-muted sm:px-8">
    <div className="mx-auto max-w-6xl space-y-3">
      <p>Costs are indicative estimates, not live prices or availability. Hotels are sample data; hotel photos are representative, not the listed property.</p>
      <details>
        <summary className="cursor-pointer">Photo credits (Wikimedia Commons)</summary>
        <ul className="mt-2 space-y-1">
          {Object.entries(credits).map(([k, c]) => (
            <li key={k}><a className="underline" href={c.url}>{c.title}</a> by {c.author || "unknown author"}, {c.license}</li>
          ))}
        </ul>
      </details>
    </div>
  </footer>
);
