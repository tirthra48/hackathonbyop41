export type RecapMeta = { title: string; dates: string; place: string };
export const W = 1280, H = 720, TITLE = 3, SEG = 2.8, FADE = 0.7, END = 2.5;
export const duration = (n: number) => TITLE + n * SEG + END;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

// Pick a recording format this browser can actually produce (null → recording unavailable).
export function pickFormat(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  const c = [["video/webm;codecs=vp9", "webm"], ["video/webm;codecs=vp8", "webm"], ["video/webm", "webm"], ["video/mp4;codecs=avc1", "mp4"], ["video/mp4", "mp4"]];
  const f = c.find(([m]) => MediaRecorder.isTypeSupported(m));
  return f ? { mime: f[0], ext: f[1] } : null;
}

export const loadImages = (urls: string[]) =>
  Promise.all(urls.map((u) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("A photo failed to load")); i.src = u; })));

function text(ctx: CanvasRenderingContext2D, s: string, y: number, size: number, a: number, serif = true) {
  ctx.globalAlpha = a;
  ctx.fillStyle = "#f6efe8";
  ctx.font = `${size}px ${serif ? "Georgia, serif" : "system-ui, sans-serif"}`;
  ctx.textAlign = "center";
  ctx.fillText(s, W / 2, y, W - 120);
}

// Pure function of time → deterministic preview and recording. Title card, Ken Burns photos with crossfades, end card.
export function renderFrame(ctx: CanvasRenderingContext2D, t: number, imgs: HTMLImageElement[], meta: RecapMeta) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#2a1235"); g.addColorStop(0.6, "#ff4d7a"); g.addColorStop(1, "#ff8a4c");
  ctx.globalAlpha = 1;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (t < TITLE) {
    text(ctx, meta.title, H / 2 - 10, 84, clamp(t / 0.6) * clamp((TITLE - t) / 0.5 + (imgs.length ? 0 : 1)));
    text(ctx, `${meta.place} · ${meta.dates}`, H / 2 + 60, 36, clamp((t - 0.3) / 0.6) * clamp((TITLE - t) / 0.5 + (imgs.length ? 0 : 1)), false);
  }
  imgs.forEach((img, i) => {
    const start = TITLE + i * SEG, p = (t - start) / (SEG + FADE);
    if (t < start || p > 1) return;
    const s = Math.max(W / img.width, H / img.height) * (i % 2 ? 1.16 - 0.12 * p : 1.04 + 0.12 * p); // Ken Burns zoom
    const dx = (i % 2 ? 1 : -1) * (p - 0.5) * W * 0.05;
    ctx.globalAlpha = clamp((t - start) / FADE);
    ctx.drawImage(img, (W - img.width * s) / 2 + dx, (H - img.height * s) / 2, img.width * s, img.height * s);
    const v = ctx.createLinearGradient(0, H * 0.65, 0, H);
    v.addColorStop(0, "transparent"); v.addColorStop(1, "rgba(0,0,0,.55)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    text(ctx, meta.place, H - 44, 34, clamp((t - start) / FADE) * 0.9);
  });
  const endAt = TITLE + imgs.length * SEG;
  if (t >= endAt) {
    ctx.globalAlpha = clamp((t - endAt) / FADE); ctx.fillStyle = "#0b0a10"; ctx.fillRect(0, 0, W, H);
    text(ctx, meta.title, H / 2 - 10, 64, clamp((t - endAt) / FADE));
    text(ctx, "Made with Wandrly", H / 2 + 50, 30, clamp((t - endAt - 0.4) / FADE), false);
  }
  ctx.globalAlpha = 1;
}

// Real-time playback; with `record` it also captures the canvas (no audio track → sound off).
export function play(canvas: HTMLCanvasElement, imgs: HTMLImageElement[], meta: RecapMeta, o: { record?: { mime: string }; onProgress: (t: number) => void }) {
  const ctx = canvas.getContext("2d")!;
  const total = duration(imgs.length);
  const chunks: Blob[] = [];
  let rec: MediaRecorder | undefined, raf = 0, cancelled = false;
  const blob = new Promise<Blob | null>((resolve, reject) => {
    if (o.record) {
      try {
        rec = new MediaRecorder(canvas.captureStream(30), { mimeType: o.record.mime, videoBitsPerSecond: 4_000_000 });
      } catch (e) { return reject(e); }
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onerror = () => reject(new Error("The browser stopped recording."));
      rec.onstop = () => resolve(cancelled ? null : new Blob(chunks, { type: o.record!.mime.split(";")[0] }));
      rec.start(250);
    }
    const t0 = performance.now();
    const loop = () => {
      const t = Math.min(total, (performance.now() - t0) / 1000);
      renderFrame(ctx, t, imgs, meta);
      o.onProgress(t);
      if (t >= total || cancelled) { if (rec && rec.state !== "inactive") rec.stop(); else resolve(null); return; }
      raf = requestAnimationFrame(loop);
    };
    loop();
  });
  return { blob, cancel: () => { cancelled = true; cancelAnimationFrame(raf); if (rec && rec.state !== "inactive") rec.stop(); } };
}
