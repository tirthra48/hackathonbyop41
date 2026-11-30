"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import type * as ML from "maplibre-gl";
import { SAT, panelPad, type Mark, type MapStop } from "./TripMap";

// Optional 3D terrain view (MapLibre + open AWS Terrain Tiles). Same pins as the 2D map; calls onFail when WebGL or tiles fail.
export default function Terrain3D({ marks: fixed, stops, day, active, onPick, onFail, satellite = false, onSatelliteFail }: { satellite?: boolean; onSatelliteFail?: () => void; marks: Mark[]; stops: MapStop[]; day: number; active: string; onPick: (s: MapStop) => void; onFail: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<{ ml: typeof ML; m: ML.Map; marks: ML.Marker[] } | null>(null);
  const pick = useRef(onPick), fail = useRef(onFail), redraw = useRef(() => {}), satFail = useRef(onSatelliteFail);
  // Satellite drapes over the same terrain as a raster layer above the street map; added only when selected.
  const base = () => {
    const m = map.current?.m;
    if (!m) return;
    if (!m.isStyleLoaded()) { m.once("load", base); return; }
    if (satellite && !m.getSource("sat")) {
      m.addSource("sat", { type: "raster", tiles: [SAT.url], tileSize: 256, maxzoom: SAT.maxNativeZoom, attribution: SAT.attribution });
      m.addLayer({ id: "sat", type: "raster", source: "sat" });
    } else if (!satellite && m.getSource("sat")) { m.removeLayer("sat"); m.removeSource("sat"); }
  };

  const draw = () => {
    if (!map.current) return;
    const { ml, m, marks } = map.current;
    marks.splice(0).forEach((x) => x.remove());
    const on = (s: MapStop) => !day || s.day === day;
    const b = new ml.LngLatBounds();
    const add = (lng: number, lat: number, text: string, cls: string, title: string, click?: () => void, popup?: string) => {
      const e = document.createElement("button");
      e.type = "button"; e.className = `trip-pin ${cls}`; e.textContent = text; e.title = title; e.setAttribute("aria-label", title);
      if (click) e.onclick = click;
      const mk = new ml.Marker({ element: e }).setLngLat([lng, lat]);
      if (popup) mk.setPopup(new ml.Popup({ offset: 16, maxWidth: "240px" }).setHTML(popup));
      marks.push(mk.addTo(m));
    };
    // eslint-disable-next-line react-hooks/immutability -- false positive: the marker DOM is built from copies of these strings
    for (const k of fixed) { add(k.lng, k.lat, k.text, k.cls, k.title, undefined, k.popup); b.extend([k.lng, k.lat]); }
    for (const s of stops) {
      add(s.lng, s.lat, String(s.n), on(s) ? (s.key === active ? "trip-pin-active" : "") : "trip-pin-dim", `${s.n}. ${s.title} — ${s.place}`, () => pick.current(s), s.popup);
      if (s.key === active) marks.at(-1)!.togglePopup(); // open the selected stop's card
      if (on(s)) b.extend([s.lng, s.lat]);
    }
    if (!b.isEmpty()) m.fitBounds(b, { padding: { top: 60, bottom: 60, left: 60, right: 60 + panelPad() }, maxZoom: 13, pitch: 60, bearing: -20, duration: 800 });
  };
  useEffect(() => { pick.current = onPick; fail.current = onFail; redraw.current = draw; satFail.current = onSatelliteFail; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(base, [satellite]);

  useEffect(() => {
    let alive = true;
    import("maplibre-gl").then((ml) => {
      if (!alive || !el.current) return;
      try {
        ml.setWorkerUrl("/maplibre-gl-worker.mjs"); // copied to public/ by the postinstall script; bundlers miss its default URL
        const m = new ml.Map({
          container: el.current, center: [(fixed[0] ?? stops[0]).lng, (fixed[0] ?? stops[0]).lat], zoom: 11, pitch: 60, bearing: -20, maxPitch: 75, cooperativeGestures: true,
          style: {
            version: 8,
            sources: {
              osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, maxzoom: 19, attribution: "© OpenStreetMap contributors" },
              dem: { type: "raster-dem", tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"], encoding: "terrarium", tileSize: 256, maxzoom: 13, attribution: "Terrain: AWS Terrain Tiles (Mapzen)" },
            },
            layers: [{ id: "osm", type: "raster", source: "osm" }],
            terrain: { source: "dem", exaggeration: 1.3 },
          },
        });
        m.addControl(new ml.NavigationControl({ visualizePitch: true }), "top-left");
        let satBad = 0;
        m.on("error", (e) => {
          const src = String((e as { sourceId?: string }).sourceId ?? e.error?.message);
          if (/dem|terrarium/i.test(src)) fail.current();
          else if (src === "sat" && ++satBad >= 4) satFail.current?.();
        });
        map.current = { ml, m, marks: [] };
        redraw.current(); // markers are DOM elements, so they don't wait for tiles
        base();
      } catch { fail.current(); } // no WebGL
    }, () => fail.current());
    return () => { alive = false; map.current?.m.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once; draw() keeps markers in sync
  }, []);
  const sig = JSON.stringify([fixed, stops, day, active]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(draw, [sig]);

  return <div ref={el} role="region" aria-label="3D terrain map" className="h-full w-full" />;
}
