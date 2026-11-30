"use client";
import { useEffect, useState } from "react";
import type { PlaceInfo } from "../server/places";

export type { PlaceInfo };
// One request per property per page load, shared by every card, list and map that shows it.
const seen = new Map<string, Promise<PlaceInfo | null>>();
const load = (id: string) => {
  if (!seen.has(id)) seen.set(id, fetch(`/api/places/${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null), () => null));
  return seen.get(id)!;
};

// undefined = loading, null = unavailable (no key, API down, or not a real hotel).
export function usePlace(placeId?: string) {
  const [p, setP] = useState<PlaceInfo | null | undefined>(placeId ? undefined : null);
  useEffect(() => {
    if (!placeId) return;
    let alive = true;
    load(placeId).then((x) => { if (alive) setP(x); });
    return () => { alive = false; };
  }, [placeId]);
  return p;
}
