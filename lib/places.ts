// Map coordinates, keyed by destination id, then by hotel area or activity title (exactly as in lib/data.ts).
// Each point was checked against OpenStreetMap (element id in `osm`). Anything not listed gets no pin.
export type Pt = { lat: number; lng: number; place: string; osm: string };

export const PLACES: Record<string, { areas: Record<string, Pt>; stops: Record<string, Pt> }> = {
  manali: {
    areas: {
      "Old Manali": { lat: 32.2552, lng: 77.1766, place: "Old Manali", osm: "way/241258377" },
      Prini: { lat: 32.2222, lng: 77.2023, place: "Prini", osm: "node/8630843714" },
      "Mall Road": { lat: 32.2444, lng: 77.1896, place: "The Mall Road", osm: "way/305817062" },
      Vashisht: { lat: 32.2669, lng: 77.1876, place: "Vashisht", osm: "node/2298138328" },
    },
    stops: {
      "Solang Valley snow activities": { lat: 32.3161, lng: 77.1566, place: "Solang Valley", osm: "node/402282690" },
      "Paragliding at Solang": { lat: 32.3161, lng: 77.1566, place: "Solang Valley", osm: "node/402282690" },
      "Hadimba temple & Old Manali walk": { lat: 32.2484, lng: 77.1808, place: "Hadimba Devi Temple", osm: "way/1222801833" },
      "Café-hopping on Mall Road": { lat: 32.2444, lng: 77.1896, place: "The Mall Road", osm: "way/305817062" },
      "Hot springs at Vashisht": { lat: 32.2669, lng: 77.1876, place: "Vashisht", osm: "node/2298138328" },
      "Atal Tunnel & Sissu day trip": { lat: 32.4689, lng: 77.1323, place: "Sissu", osm: "node/342116474" },
      "Jogini waterfall hike": { lat: 32.2752, lng: 77.188, place: "Lower Jogini Falls", osm: "node/856333170" },
      "Naggar castle & art gallery": { lat: 32.112, lng: 77.1646, place: "Naggar Castle", osm: "node/861687589" },
    },
  },
};
