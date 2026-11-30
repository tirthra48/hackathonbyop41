"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";

export type MapStop = { key: string; n: number; day: number; title: string; place: string; lat: number; lng: number; popup?: string }; // popup: escaped HTML
// Fixed markers that aren't numbered stops: hotel area (H), suggested arrival point (✈), custom destination centre (•).
export type Mark = { key: string; text: string; cls: string; title: string; lat: number; lng: number; popup?: string }; // popup: escaped HTML

// Room for the day panel that overlays the map on wide screens (ItineraryView), so no pin hides under it.
export const panelPad = () => (document.querySelector("[data-map-panel]") && matchMedia("(min-width: 1024px)").matches ? 370 : 0);

// Satellite base layer: Sentinel-2 cloudless 2016 by EOX, CC BY 4.0 (commercial use allowed with this attribution; no key).
// 10 m imagery, so tiles stop at zoom 14 and are enlarged beyond that.
// With NEXT_PUBLIC_ARCGIS_API_KEY set: Esri World Imagery (sub-metre in most cities, tiles to zoom 19). The key is a
// browser-visible ArcGIS access token: restrict it to the site's referrers in the ArcGIS dashboard.
// Without it: EOX Sentinel-2 cloudless 2016 (CC BY 4.0, no key), 10 m pixels, native to zoom 14, so soft up close.
const ESRI = process.env.NEXT_PUBLIC_ARCGIS_API_KEY;
export const SAT = ESRI ? {
  url: `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=${ESRI}`, maxNativeZoom: 19, sharp: true,
  attribution: 'Powered by <a href="https://www.esri.com">Esri</a> · Imagery: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
} : {
  url: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg", maxNativeZoom: 14, sharp: false,
  attribution: 'Satellite: <a href="https://cloudless.eox.at">Sentinel-2 cloudless 2016 by EOX IT Services GmbH</a> (contains modified Copernicus Sentinel data 2016), <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',
};
const OSM = { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' };

const pin = (L: typeof Leaflet, text: string, cls: string) =>
  L.divIcon({ className: "", html: `<span class="trip-pin ${cls}">${text}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] });

// Read-only map: pins and a dashed "Stop order" line for the selected day. Not routing.
export default function TripMap({ marks, stops, day, onPick, active = "", satellite = false, onSatelliteFail, className = "h-80 lg:h-[28rem]" }: { marks: Mark[]; stops: MapStop[]; day: number; onPick: (s: MapStop) => void; active?: string; satellite?: boolean; onSatelliteFail?: () => void; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<{ L: typeof Leaflet; m: Leaflet.Map; layer: Leaflet.LayerGroup; osm: Leaflet.TileLayer; sat?: Leaflet.TileLayer } | null>(null);
  const [loading, setLoading] = useState(false); // until the first satellite tile arrives
  const pick = useRef(onPick), redraw = useRef(() => {}), satFail = useRef(onSatelliteFail), wantSat = useRef(satellite);

  // Swaps only the base layer: pins, popovers, day and zoom stay as they are. Satellite tiles load on first use.
  const base = () => {
    if (!map.current) return;
    const { L, m, osm } = map.current;
    if (wantSat.current) {
      if (!map.current.sat) {
        let ok = 0, bad = 0;
        const sat = L.tileLayer(SAT.url, { maxNativeZoom: SAT.maxNativeZoom, maxZoom: 19, attribution: SAT.attribution });
        sat.on("tileload", () => { ok++; setLoading(false); }).on("tileerror", () => { if (++bad >= 4 && !ok) { setLoading(false); satFail.current?.(); } });
        setLoading(true);
        map.current.sat = sat;
      }
      map.current.sat.addTo(m); osm.remove();
    } else { osm.addTo(m); map.current.sat?.remove(); }
  };

  const draw = () => {
    if (!map.current) return;
    const { L, m, layer } = map.current;
    layer.clearLayers();
    const on = (s: MapStop) => !day || s.day === day;
    const focus: Leaflet.LatLngExpression[] = [];
    let open: Leaflet.Marker | undefined; // the selected stop: its card opens after the view settles (auto-pans into view)
    for (const k of marks) { const mk = L.marker([k.lat, k.lng], { icon: pin(L, k.text, k.cls), title: k.title, keyboard: true }).addTo(layer); if (k.popup) mk.bindPopup(k.popup, { maxWidth: 240 }); focus.push([k.lat, k.lng]); }
    for (const s of stops) {
      const mk = L.marker([s.lat, s.lng], { icon: pin(L, String(s.n), on(s) ? (s.key === active ? "trip-pin-active" : "") : "trip-pin-dim"), title: `${s.n}. ${s.title} — ${s.place}`, zIndexOffset: on(s) ? 1000 : 0, keyboard: true }).addTo(layer);
      if (s.popup) mk.bindPopup(s.popup, { maxWidth: 240, autoPanPadding: [24, 24] });
      mk.on("click", () => pick.current(s));
      if (on(s)) focus.push([s.lat, s.lng]);
      if (s.key === active) open = mk;
    }
    const ordered = stops.filter((s) => day && s.day === day);
    if (ordered.length > 1) L.polyline(ordered.map((s) => [s.lat, s.lng]), { color: "#a4522c", weight: 3, dashArray: "6 8" }).bindTooltip("Stop order", { sticky: true }).addTo(layer);
    if (focus.length) m.fitBounds(L.latLngBounds(focus), { paddingTopLeft: [36, 36], paddingBottomRight: [36 + panelPad(), 36], maxZoom: 14, animate: false });
    open?.openPopup();
  };

  useEffect(() => { pick.current = onPick; redraw.current = draw; satFail.current = onSatelliteFail; });
   
  useEffect(() => { wantSat.current = satellite; base(); }, [satellite]);

  useEffect(() => {
    let alive = true, ro: ResizeObserver | undefined;
    import("leaflet").then((L) => {
      if (!alive || !el.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false, zoomControl: true });
      map.current = { L, m, layer: L.layerGroup().addTo(m), osm: L.tileLayer(OSM.url, { maxZoom: 19, attribution: OSM.attribution }) };
      base();
      draw();
      // The mobile panel starts hidden: re-measure whenever the container is shown or resized.
      let w = 0;
      ro = new ResizeObserver(([e]) => { m.invalidateSize(); if (e.contentRect.width && !w) redraw.current(); w = e.contentRect.width; });
      ro.observe(el.current);
    });
    return () => { alive = false; ro?.disconnect(); map.current?.m.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const sig = JSON.stringify([marks, stops, day, active]); // redraw only when the pins really change, so panning isn't reset
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(draw, [sig]);

  return (
    <div className={`relative w-full ${className}`}>
      <div ref={el} role="region" aria-label="Trip map" className="size-full rounded-xl border border-cream/15 [.border-0_&]:border-0" />
      {satellite && loading && <p role="status" className="pointer-events-none absolute bottom-8 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs text-white">Loading satellite imagery…</p>}
    </div>
  );
}
