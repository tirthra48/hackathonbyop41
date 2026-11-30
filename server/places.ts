// Google Places API (New) for real hotels: name, address, location and one property photo, fetched live per request.
// Only Place IDs are stored in our catalogue (Google allows keeping those); everything else is shown as returned, with attribution.
const KEY = process.env.GOOGLE_MAPS_API_KEY;
export const placesEnabled = !!KEY;
const BASE = "https://places.googleapis.com/v1";

export type Author = { name: string; uri: string };
export type PlaceInfo = {
  id: string; name: string; address: string; mapsUri: string; lat: number; lng: number;
  photo: { url: string; authors: Author[] } | null;
};
type GPlace = {
  id: string; displayName?: { text: string }; formattedAddress?: string; googleMapsUri?: string; location?: { latitude: number; longitude: number };
  photos?: { name: string; authorAttributions?: { displayName: string; uri: string }[] }[];
};

const get = async <T>(url: string, mask?: string): Promise<T> => {
  const r = await fetch(url, { headers: { "X-Goog-Api-Key": KEY!, ...(mask && { "X-Goog-FieldMask": mask }) }, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`Google Places ${r.status}`); // status only: the body can echo request details
  return r.json() as Promise<T>;
};

// Prefers a photo posted by the property itself (author = the place's own name), else Google's first photo.
export async function placeInfo(id: string): Promise<PlaceInfo> {
  const p = await get<GPlace>(`${BASE}/places/${encodeURIComponent(id)}?languageCode=en`, "id,displayName,formattedAddress,googleMapsUri,location,photos");
  const name = p.displayName?.text ?? "";
  const photos = p.photos ?? [];
  const pick = photos.find((x) => x.authorAttributions?.some((a) => a.displayName === name)) ?? photos[0];
  const media = pick && await get<{ photoUri: string }>(`${BASE}/${pick.name}/media?maxWidthPx=1200&skipHttpRedirect=true`).catch(() => null);
  return {
    id: p.id, name, address: p.formattedAddress ?? "", mapsUri: p.googleMapsUri ?? "",
    lat: p.location?.latitude ?? 0, lng: p.location?.longitude ?? 0,
    photo: media?.photoUri ? { url: media.photoUri, authors: (pick!.authorAttributions ?? []).map((a) => ({ name: a.displayName, uri: a.uri })) } : null,
  };
}

// Used by the lookup script to find candidate properties; not exposed over HTTP.
export async function searchHotel(textQuery: string) {
  const r = await fetch(`${BASE}/places:searchText`, {
    method: "POST", signal: AbortSignal.timeout(10_000),
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY!, "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.types,places.googleMapsUri" },
    body: JSON.stringify({ textQuery, includedType: "lodging", languageCode: "en", pageSize: 3 }),
  });
  if (!r.ok) throw new Error(`Google Places ${r.status}`);
  return ((await r.json()) as { places?: (GPlace & { types?: string[] })[] }).places ?? [];
}
