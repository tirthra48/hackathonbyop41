import Image from "next/image";
import Link from "next/link";
import { APP_NAME, GROUP_HREF, HERO_PHOTO, SOLO_HREF } from "@/lib/config";
import { findDestination, estimate, inr, seasonLabel } from "@/lib/data";
import credits from "@/lib/photo-credits.json";
import Preview from "./Preview";

const press = "transition duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98]";

export function Hero() {
  return (
    <section aria-label="Start planning" className="relative flex min-h-[100svh] flex-col overflow-hidden text-white">
      <Image src={HERO_PHOTO} alt="The Spiti River braiding across a wide valley floor below bare Himalayan peaks" fill priority sizes="100vw" className="object-cover object-[62%_center]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_24_20/0.88),rgb(18_24_20/0.3)_55%,rgb(18_24_20/0.15))]" aria-hidden />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="font-serif text-2xl font-semibold">{APP_NAME}</Link>
        <nav className="flex gap-1 text-sm">
          <a href="#explore" className="rounded-full px-3 py-2 hover:bg-white/10">Destinations</a>
          <a href="#preview" className="hidden rounded-full px-3 py-2 hover:bg-white/10 sm:block">Sample trip</a>
        </nav>
      </header>
      <div className="relative z-10 mx-auto mt-auto w-full max-w-6xl px-5 pb-7 sm:px-8 sm:pb-12">
        <h1 className="max-w-4xl font-serif text-[2.9rem] font-semibold leading-[0.98] tracking-tight sm:text-7xl lg:text-[6.5rem]">Plan the trip.<br />Keep the memories.</h1>
        <p className="mt-4 max-w-xl text-lg text-white/90 sm:text-xl">Find a destination, compare stays, and build a trip around your budget.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href={SOLO_HREF} className={`rounded-full bg-white px-7 py-3.5 text-center font-semibold text-cream ${press}`}>Plan a solo trip</Link>
          <Link href={GROUP_HREF} className={`rounded-full border border-white/70 px-7 py-3.5 text-center font-semibold hover:bg-white/10 ${press}`}>Plan a group trip</Link>
        </div>
        <p className="mt-6 text-xs text-white/75"><span className="font-semibold text-white">Spiti Valley, Himachal Pradesh</span> · Photo {credits.hero.author}, <a className="underline" href={credits.hero.url}>{credits.hero.license}</a></p>
      </div>
    </section>
  );
}

const PICKS = [
  ["manali", "Snow at Solang Valley in winter, paragliding in spring, and slow café afternoons in Old Manali."],
  ["goa", "Quiet northern beaches like Mandrem, Portuguese-era lanes in Fontainhas and fish thalis in Panjim."],
  ["jaipur", "Amber Fort at sunrise, block-printing workshops and dal-baati inside the old walled city."],
] as const;

export const Explore = () => (
  <section id="explore" aria-labelledby="explore-h" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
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
