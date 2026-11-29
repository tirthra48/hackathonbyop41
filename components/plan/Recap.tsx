"use client";
import { useEffect, useRef, useState } from "react";
import { W, H, RecapMeta, duration, loadImages, pickFormat, play, renderFrame } from "@/lib/recap";
import { dateRange } from "@/lib/trip";
import { Btn } from "../fx";
import { Heading, StepProps } from "./steps";

export type Photo = { id: string; url: string; name: string };
const MAX = 20;

export default function Recap({ trip, photos, setPhotos }: StepProps & { photos: Photo[]; setPhotos: React.Dispatch<React.SetStateAction<Photo[]>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const job = useRef<ReturnType<typeof play>>(null);
  const [t, setT] = useState(0);
  const [busy, setBusy] = useState<"" | "play" | "record">("");
  const [err, setErr] = useState("");
  const [out, setOut] = useState<{ url: string; ext: string } | null>(null);
  const [fmt, setFmt] = useState<ReturnType<typeof pickFormat> | undefined>(undefined);
  const meta: RecapMeta = { title: trip.name || `Trip to ${trip.dest}`, place: trip.dest, dates: dateRange(trip.start, trip.days) };
  const total = duration(photos.length);

  useEffect(() => setFmt(pickFormat()), []);
  // Static preview frame whenever photos or scrub position change.
  useEffect(() => {
    if (busy) return;
    let live = true;
    loadImages(photos.map((p) => p.url)).then((imgs) => live && renderFrame(canvas.current!.getContext("2d")!, t, imgs, meta)).catch((e) => setErr(e.message));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos, t, busy, trip.name, trip.start, trip.days, trip.dest]);
  useEffect(() => () => { job.current?.cancel(); }, []);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  const add = (files: FileList | null) => {
    if (!files) return;
    const ok = [...files].filter((f) => f.type.startsWith("image/"));
    setErr(ok.length < files.length ? "Some files were skipped — only images are supported." : photos.length + ok.length > MAX ? `Max ${MAX} photos; extras were skipped.` : "");
    setPhotos((p) => [...p, ...ok.slice(0, MAX - p.length).map((f) => ({ id: crypto.randomUUID(), url: URL.createObjectURL(f), name: f.name }))]);
    setOut(null);
  };

  const run = async (record: boolean) => {
    setErr(""); setOut(null); setBusy(record ? "record" : "play");
    try {
      const imgs = await loadImages(photos.map((p) => p.url));
      job.current = play(canvas.current!, imgs, meta, { record: record ? fmt! : undefined, onProgress: setT });
      const b = await job.current.blob;
      if (b && fmt) setOut({ url: URL.createObjectURL(b), ext: fmt.ext });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong while rendering the recap.");
    } finally { setBusy(""); job.current = null; }
  };

  return (
    <section>
      <Heading kicker="Step · Recap" title="Relive the trip" sub="Add photos (they stay in this browser), preview, then record a downloadable video. Sound is off." />
      <div className="mx-auto max-w-3xl space-y-5">
        <label className="glass flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-dashed p-8 text-center focus-within:outline focus-within:outline-2">
          <span className="text-lg font-semibold">＋ Add photos</span><span className="text-sm text-muted">JPG, PNG or WebP · up to {MAX}</span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
        {err && <p role="alert" className="rounded-xl border border-rose/50 bg-rose/10 text-rose p-3 text-sm">{err}</p>}
        {photos.length === 0 ? (
          <p className="rounded-2xl border border-cream/15 p-6 text-center text-muted">No photos yet. Add a few to build your recap — the title card preview is below.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5" aria-label="Photo preview">
            {photos.map((p) => (
              <li key={p.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.name} className="aspect-square w-full rounded-xl object-cover" />
                <button aria-label={`Remove ${p.name}`} onClick={() => { URL.revokeObjectURL(p.url); setPhotos((x) => x.filter((y) => y.id !== p.id)); setOut(null); }} className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/70 text-sm">✕</button>
              </li>
            ))}
          </ul>
        )}
        <canvas ref={canvas} width={W} height={H} aria-label="Recap preview" className="w-full rounded-2xl border border-cream/15 bg-black" />
        <label className="block text-sm">Scrub preview
          <input type="range" min={0} max={total} step={0.05} value={t} disabled={!!busy} onChange={(e) => setT(Number(e.target.value))} className="mt-1 w-full accent-[#a4522c]" /></label>
        <div className="flex flex-wrap items-center gap-3">
          <Btn kind="glass" disabled={!!busy || !photos.length} onClick={() => run(false)}>▶ Play preview</Btn>
          <Btn disabled={!!busy || !photos.length || !fmt} onClick={() => run(true)}>{busy === "record" ? `Recording… ${Math.round((t / total) * 100)}%` : "⏺ Record & download"}</Btn>
          {busy && <Btn kind="ghost" onClick={() => job.current?.cancel()}>Stop</Btn>}
        </div>
        {fmt === null && <p role="alert" className="rounded-xl border border-gold/50 bg-gold/10 p-3 text-sm">Video recording isn’t available in this browser (no MediaRecorder or supported format). You can still play the preview — try a recent Chrome, Edge or Firefox to download a video.</p>}
        {busy === "record" && <p className="text-sm text-muted">Recording in real time ({total.toFixed(0)}s). Keep this tab visible until it finishes.</p>}
        {out && (
          <div className="glass space-y-3 rounded-2xl p-5">
            <p className="font-semibold">Your recap is ready</p>
            <video src={out.url} controls muted playsInline className="w-full rounded-xl" />
            <Btn href={undefined} onClick={() => { const a = document.createElement("a"); a.href = out.url; a.download = `recap.${out.ext}`; a.click(); }}>⬇ Download .{out.ext}</Btn>
          </div>
        )}
      </div>
    </section>
  );
}
