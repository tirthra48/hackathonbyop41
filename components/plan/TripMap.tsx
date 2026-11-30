"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type * as Leaflet from "leaflet";

export type MapStop = { key: string; n: number; day: number; title: string; place: string; lat: number; lng: number };
// Fixed markers that aren't numbered stops: hotel area (H), suggested arrival point (✈), custom destination centre (•).
export type Mark = { key: string; text: string; cls: string; title: string; lat: number; lng: number };

// Room for the day panel that overlays the map on wide screens (ItineraryView), so no pin hides under it.
export const panelPad = () => (document.querySelector("[data-map-panel]") && matchMedia("(min-width: 1024px)").matches ? 370 : 0);

const pin = (L: typeof Leaflet, text: string, cls: string) =>
  L.divIcon({ className: "", html: `<span class="trip-pin ${cls}">${text}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] });

// Read-only map: pins and a dashed "Stop order" line for the selected day. Not routing.
export default function TripMap({ marks, stops, day, onPick, active = "", className = "h-80 lg:h-[28rem]" }: { marks: Mark[]; stops: MapStop[]; day: number; onPick: (s: MapStop) => void; active?: string; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<{ L: typeof Leaflet; m: Leaflet.Map; layer: Leaflet.LayerGroup } | null>(null);
  const pick = useRef(onPick), redraw = useRef(() => {});

  const draw = () => {
    if (!map.current) return;
    const { L, m, layer } = map.current;
    layer.clearLayers();
    const on = (s: MapStop) => !day || s.day === day;
    const focus: Leaflet.LatLngExpression[] = [];
    for (const k of marks) { L.marker([k.lat, k.lng], { icon: pin(L, k.text, k.cls), title: k.title, keyboard: true }).addTo(layer); focus.push([k.lat, k.lng]); }
    for (const s of stops) {
      const mk = L.marker([s.lat, s.lng], { icon: pin(L, String(s.n), on(s) ? (s.key === active ? "trip-pin-active" : "") : "trip-pin-dim"), title: `${s.n}. ${s.title} — ${s.place}`, zIndexOffset: on(s) ? 1000 : 0, keyboard: true }).addTo(layer);
      mk.on("click", () => pick.current(s));
      if (on(s)) focus.push([s.lat, s.lng]);
    }
    const ordered = stops.filter((s) => day && s.day === day);
    if (ordered.length > 1) L.polyline(ordered.map((s) => [s.lat, s.lng]), { color: "#a4522c", weight: 3, dashArray: "6 8" }).bindTooltip("Stop order", { sticky: true }).addTo(layer);
    if (focus.length) m.fitBounds(L.latLngBounds(focus), { paddingTopLeft: [36, 36], paddingBottomRight: [36 + panelPad(), 36], maxZoom: 14 });
  };

  useEffect(() => { pick.current = onPick; redraw.current = draw; });

  useEffect(() => {
    let alive = true, ro: ResizeObserver | undefined;
    import("leaflet").then((L) => {
      if (!alive || !el.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false, zoomControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
      map.current = { L, m, layer: L.layerGroup().addTo(m) };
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

  return <div ref={el} role="region" aria-label="Trip map" className={`w-full rounded-xl border border-cream/15 ${className}`} />;
}
