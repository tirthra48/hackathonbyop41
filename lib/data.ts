import { REAL_HOTELS, type Tier } from "./realHotels.ts";

// Editable catalogue. All money is an indicative INR estimate per person, never a live price.
export type Tag = "beach" | "mountains" | "food" | "culture" | "nature" | "adventure" | "nightlife" | "relax";
export const TAGS: Tag[] = ["beach", "mountains", "food", "culture", "nature", "adventure", "nightlife", "relax"];
export type Style = "relaxed" | "adventurous" | "mix";
export type Activity = { title: string; tag: Tag; cost: number };
export type Destination = {
  id: string; name: string; country: string; photo: string; vibe: string;
  tags: Tag[]; style: Style;
  months: number[]; // best months, 1–12
  days: [number, number]; // suggested trip length
  transport: number; // return travel from a major Indian metro
  perDay: number; // twin-share mid-range stay + meals + local transport + a paid activity
  foodPerDay: number; activities: Activity[];
};
// No real property photos are licensed, so every hotel shows a representative photo of its type (never a landscape).
export type HotelKind = "city" | "boutique" | "hostel" | "resort" | "heritage" | "lodge" | "villa";
// Sample hotels carry a made-up rating and rate. Real ones (placeId set) carry neither: their `rate` is only a planning
// estimate for the tier, and name, address and photo come live from Google Places.
export type Hotel = { id: string; name: string; rate: number; rating?: number; area: string; perks: string[]; photo: string; photoNote: string; placeId?: string; tier?: Tier };

export const COST_INCLUDES = "Return economy travel from a major Indian city, mid-range twin-share stay, meals, local transport and a few paid activities.";
export const COST_EXCLUDES = "Visas, insurance, shopping, peak-season surcharges and travel from smaller cities.";

const a = (tag: Tag, title: string, cost: number): Activity => ({ tag, title, cost });
const D = (id: string, name: string, country: string, vibe: string, style: Style, tags: Tag[], months: number[], days: [number, number], transport: number, perDay: number, foodPerDay: number, activities: Activity[], photo = `/img/dest/${id}.jpg`): Destination =>
  ({ id, name, country, photo, vibe, style, tags, months, days, transport, perDay, foodPerDay, activities });
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const DESTINATIONS: Destination[] = [
  // India
  D("goa", "Goa", "India", "Beach shacks & sunsets", "mix", ["beach", "nightlife", "food", "relax", "culture"], [11, 12, 1, 2], [3, 5], 3500, 6100, 1400,
    [a("beach", "Sunrise walk at Palolem", 0), a("beach", "Jet-ski & parasailing at Baga", 2200), a("culture", "Old Goa churches & Fontainhas walk", 600), a("food", "Fish-thali crawl in Panjim", 900), a("nightlife", "Silent-disco night at Anjuna", 1500), a("adventure", "Dolphin cruise & Butterfly Beach kayak", 1800), a("relax", "Ayurvedic massage & beach loungers", 2000), a("culture", "Spice plantation lunch", 1100), a("food", "Sunset feni & seafood at Chapora", 1600), a("beach", "Hidden-cove picnic at Agonda", 500)]),
  D("manali", "Manali", "India", "Snow peaks & cosy cafés", "adventurous", ["mountains", "adventure", "nature", "food"], [12, 1, 2, 3, 5, 6], [4, 6], 5000, 4750, 1100,
    [a("adventure", "Solang Valley snow activities", 2400), a("adventure", "Paragliding at Solang", 3000), a("culture", "Hadimba temple & Old Manali walk", 300), a("food", "Café-hopping on Mall Road", 1200), a("relax", "Hot springs at Vashisht", 400), a("mountains", "Atal Tunnel & Sissu day trip", 3500), a("food", "Siddu & trout lunch by the Beas", 1000), a("nightlife", "Bonfire & live music night", 1400), a("nature", "Jogini waterfall hike", 0), a("culture", "Naggar castle & art gallery", 700)]),
  D("jaipur", "Jaipur", "India", "Palaces, bazaars & thalis", "relaxed", ["culture", "food", "relax"], [10, 11, 12, 1, 2, 3], [2, 4], 3000, 4750, 1200,
    [a("culture", "Amber Fort sunrise tour", 1100), a("culture", "City Palace & Jantar Mantar", 900), a("food", "Dal-baati churma & lassi crawl", 800), a("culture", "Hawa Mahal & Johari Bazaar walk", 300), a("nightlife", "Rooftop dinner at Nahargarh", 2200), a("relax", "Heritage-haveli spa", 2600), a("adventure", "Hot-air balloon over Amer", 9000), a("food", "Block-printing & chai workshop", 1300), a("culture", "Jaigarh Fort viewpoint", 700), a("relax", "Sunset at Panna Meena stepwell", 0)]),
  D("kerala", "Kerala Backwaters", "India", "Houseboats, palms & slow water", "relaxed", ["nature", "relax", "food", "culture", "beach"], [10, 11, 12, 1, 2, 3], [4, 6], 9000, 4500, 1200,
    [a("relax", "Overnight houseboat on Vembanad Lake", 6000), a("nature", "Village canoe ride in Kuttanad", 900), a("food", "Kerala sadya & toddy-shop lunch", 700), a("culture", "Kathakali performance in Kochi", 500), a("beach", "Marari beach afternoon", 0), a("relax", "Ayurvedic massage", 2200), a("culture", "Fort Kochi heritage walk", 0), a("nature", "Munnar tea-estate drive", 2500)]),
  D("rishikesh", "Rishikesh", "India", "Rapids, yoga & the Ganga", "adventurous", ["adventure", "nature", "mountains", "relax", "culture"], [2, 3, 4, 9, 10, 11], [3, 5], 4000, 2800, 800,
    [a("adventure", "White-water rafting from Shivpuri", 1500), a("relax", "Morning yoga by the river", 500), a("culture", "Ganga aarti at Triveni Ghat", 0), a("adventure", "Bungee jump at Mohan Chatti", 3700), a("nature", "Neer Garh waterfall hike", 0), a("food", "Café trail in Tapovan", 900), a("mountains", "Kunjapuri sunrise trek", 600), a("adventure", "Riverside camping night", 2500)]),
  D("udaipur", "Udaipur", "India", "Lake palaces & rooftop dinners", "relaxed", ["culture", "food", "relax"], [10, 11, 12, 1, 2, 3], [3, 4], 6000, 4500, 1200,
    [a("relax", "Sunset boat on Lake Pichola", 800), a("culture", "City Palace museum", 700), a("food", "Rooftop dinner facing the lake", 2000), a("culture", "Bagore ki Haveli folk show", 300), a("nature", "Sajjangarh Monsoon Palace sunset", 400), a("food", "Rajasthani cooking class", 1800), a("culture", "Old-city lanes & miniature painting studio", 500)]),
  D("varanasi", "Varanasi", "India", "Ghats, rituals & street food", "mix", ["culture", "food"], [10, 11, 12, 1, 2, 3], [2, 4], 5000, 3000, 700,
    [a("culture", "Dawn boat ride along the ghats", 600), a("culture", "Evening Ganga aarti at Dashashwamedh", 0), a("food", "Kachori, lassi & malaiyo crawl", 500), a("culture", "Sarnath day trip", 900), a("culture", "Silk-weaving workshop visit", 300), a("food", "Banarasi paan & chaat evening", 400), a("relax", "Assi ghat morning music", 0)]),
  D("ladakh", "Ladakh", "India", "High passes & blue lakes", "adventurous", ["mountains", "adventure", "nature", "culture"], [6, 7, 8, 9], [6, 9], 14000, 5000, 1000,
    [a("mountains", "Khardung La drive", 2500), a("nature", "Pangong Tso overnight", 4000), a("culture", "Thiksey & Hemis monasteries", 600), a("adventure", "Nubra dunes & camel ride", 1500), a("adventure", "Zanskar river rafting", 2500), a("culture", "Leh old town & Shanti Stupa", 0), a("food", "Thukpa & momo trail in Leh", 600)]),
  D("andaman", "Andaman Islands", "India", "Clear water & coral reefs", "mix", ["beach", "nature", "adventure", "relax"], [11, 12, 1, 2, 3, 4, 5], [5, 7], 16000, 6000, 1500,
    [a("beach", "Radhanagar Beach sunset", 0), a("adventure", "Scuba try-dive at Havelock", 4500), a("nature", "Elephant Beach snorkelling", 1500), a("culture", "Cellular Jail light & sound show", 300), a("adventure", "Sea kayaking through mangroves", 3000), a("relax", "Neil Island cycling & beach day", 500), a("food", "Seafood dinner at Havelock", 1500)]),
  D("darjeeling", "Darjeeling", "India", "Tea slopes & Kanchenjunga views", "relaxed", ["mountains", "nature", "culture", "food"], [3, 4, 5, 10, 11], [3, 5], 9000, 3500, 900,
    [a("mountains", "Tiger Hill sunrise", 400), a("culture", "Toy-train joyride", 1600), a("food", "Tea-estate tasting tour", 800), a("culture", "Ghoom monastery & Japanese temple", 0), a("nature", "Batasia Loop walk", 50), a("food", "Glenary's breakfast & momos", 700), a("adventure", "Ropeway over the tea gardens", 300)]),
  D("coorg", "Coorg", "India", "Coffee estates & misty hills", "relaxed", ["nature", "mountains", "relax", "food"], [10, 11, 12, 1, 2, 3], [2, 4], 6000, 4000, 1000,
    [a("nature", "Abbey Falls & coffee-estate walk", 300), a("mountains", "Mandalpatti jeep ride", 2500), a("food", "Kodava pandi curry lunch", 700), a("culture", "Namdroling Golden Temple", 0), a("relax", "Plantation stay afternoon", 0), a("adventure", "Barapole river rafting", 1500), a("nature", "Raja's Seat sunset", 50)]),
  D("hampi", "Hampi", "India", "Boulders, ruins & river crossings", "mix", ["culture", "adventure", "nature"], [10, 11, 12, 1, 2], [2, 3], 6000, 2500, 700,
    [a("culture", "Virupaksha & Vittala temples", 600), a("adventure", "Bouldering near Hampi Island", 1500), a("nature", "Coracle ride on the Tungabhadra", 400), a("nature", "Matanga Hill sunrise", 0), a("culture", "Royal Enclosure & Lotus Mahal by bike", 400), a("food", "Thali at a riverside café", 400)]),
  D("pondicherry", "Pondicherry", "India", "French streets & sea breeze", "relaxed", ["beach", "food", "culture", "relax"], [10, 11, 12, 1, 2, 3], [2, 4], 6000, 3500, 1200,
    [a("culture", "White Town heritage walk", 0), a("beach", "Paradise Beach by boat", 400), a("food", "Creole-Tamil food crawl", 1200), a("culture", "Auroville & Matrimandir viewpoint", 0), a("adventure", "Surf lesson at Serenity Beach", 1500), a("relax", "Promenade sunrise & café breakfast", 500)]),
  D("meghalaya", "Meghalaya", "India", "Living root bridges & waterfalls", "adventurous", ["nature", "adventure", "mountains"], [10, 11, 12, 1, 2, 3, 4], [4, 6], 12000, 3500, 900,
    [a("adventure", "Double-decker root bridge trek", 500), a("nature", "Nohkalikai Falls viewpoint", 50), a("adventure", "Caving at Mawsmai", 100), a("nature", "Dawki clear-river boat ride", 800), a("culture", "Mawlynnong village walk", 50), a("food", "Jadoh & Khasi food in Shillong", 500), a("mountains", "Laitlum canyon sunset", 0)]),
  // International
  D("bali", "Bali", "Indonesia", "Terraces, temples & surf", "mix", ["beach", "culture", "nature", "relax", "adventure", "food"], [4, 5, 6, 7, 8, 9, 10], [5, 8], 9000, 14000, 2200,
    [a("culture", "Tegallalang rice terrace sunrise", 800), a("culture", "Uluwatu temple & Kecak dance", 1800), a("beach", "Surf lesson at Canggu", 2500), a("relax", "Ubud spa & jungle swing", 3200), a("food", "Balinese cooking class", 2600), a("adventure", "Mount Batur sunrise trek", 3400), a("nightlife", "Beach-club evening in Seminyak", 3000), a("beach", "Nusa Penida day trip", 4200), a("food", "Warung food tour in Ubud", 1200), a("relax", "Sunset yoga on the cliffs", 900)]),
  D("dubai", "Dubai", "United Arab Emirates", "Skyline, desert & shopping", "mix", ["nightlife", "adventure", "culture", "food", "beach"], [11, 12, 1, 2, 3], [4, 5], 11000, 18500, 3200,
    [a("culture", "Burj Khalifa At The Top", 4500), a("adventure", "Desert safari with dune bashing", 4200), a("food", "Old Dubai souk & Al Fahidi food walk", 1800), a("beach", "Jumeirah beach & Kite Beach day", 0), a("nightlife", "Marina yacht dinner cruise", 6500), a("relax", "Hammam & spa at a palm resort", 5200), a("adventure", "Ski Dubai & indoor skydive", 5000), a("culture", "Dubai Frame & Museum of the Future", 3600), a("food", "Brunch at Dubai Creek", 3200), a("relax", "Dubai Fountain evening stroll", 0)]),
  D("phuket", "Phuket & Krabi", "Thailand", "Island hops & night markets", "mix", ["beach", "nightlife", "food", "adventure", "relax"], [11, 12, 1, 2, 3, 4], [4, 6], 22000, 5500, 1800,
    [a("beach", "Phi Phi islands speedboat day", 4000), a("adventure", "Railay rock-climbing taster", 3000), a("food", "Phuket Old Town street food", 900), a("nightlife", "Bangla Road evening", 1500), a("relax", "Thai massage on the beach", 900), a("nature", "James Bond Island sea canoe", 3500), a("culture", "Big Buddha & Wat Chalong", 0)]),
  D("vietnam", "Hanoi & Ha Long Bay", "Vietnam", "Limestone bays & pho stalls", "mix", ["food", "culture", "nature", "adventure"], [10, 11, 12, 1, 2, 3, 4], [6, 9], 28000, 4500, 1500,
    [a("nature", "Ha Long Bay overnight cruise", 9000), a("food", "Hanoi street-food night walk", 1500), a("culture", "Old Quarter & Hoan Kiem Lake", 0), a("adventure", "Kayaking in Lan Ha Bay", 1500), a("nature", "Ninh Binh boat ride & bike", 2500), a("culture", "Water-puppet show", 600), a("food", "Egg-coffee café hop", 400)]),
  D("singapore", "Singapore", "Singapore", "Gardens, hawkers & skyline", "relaxed", ["food", "culture", "nightlife", "nature"], ALL, [3, 5], 25000, 9000, 2500,
    [a("nature", "Gardens by the Bay & Supertree show", 1800), a("food", "Hawker-centre tasting at Lau Pa Sat", 1200), a("culture", "Chinatown & Little India walk", 0), a("nightlife", "Clarke Quay riverside evening", 2000), a("adventure", "Sentosa & Universal Studios", 5500), a("nature", "Night Safari", 3500), a("relax", "Marina Bay light show", 0)]),
  D("srilanka", "Sri Lanka", "Sri Lanka", "Tea trains, forts & surf", "mix", ["beach", "nature", "culture", "adventure"], [12, 1, 2, 3, 4], [5, 8], 18000, 5000, 1500,
    [a("nature", "Kandy to Ella scenic train", 800), a("adventure", "Little Adam's Peak hike", 0), a("culture", "Sigiriya rock fortress", 3000), a("beach", "Mirissa whale watching", 4500), a("culture", "Galle Fort sunset walk", 0), a("nature", "Yala safari", 5000), a("food", "Rice & curry cooking class", 1500)]),
  D("maldives", "Maldives", "Maldives", "Overwater villas & lagoons", "relaxed", ["beach", "relax", "nature"], [11, 12, 1, 2, 3, 4], [3, 5], 30000, 16000, 3500,
    [a("beach", "Sandbank picnic", 3500), a("nature", "Snorkelling with turtles", 3000), a("relax", "Sunset dolphin cruise", 3500), a("adventure", "Scuba discovery dive", 8000), a("relax", "Spa afternoon", 6000), a("culture", "Local-island visit in Maafushi", 1000)]),
  D("nepal", "Kathmandu & Pokhara", "Nepal", "Himalayan views & old squares", "adventurous", ["mountains", "adventure", "culture", "nature"], [10, 11, 12, 3, 4, 5], [5, 8], 14000, 3500, 1000,
    [a("culture", "Kathmandu Durbar Square & Swayambhu", 800), a("mountains", "Sarangkot sunrise over Annapurna", 500), a("adventure", "Paragliding over Phewa Lake", 7000), a("relax", "Phewa Lake boating", 600), a("mountains", "Australian Camp day hike", 1500), a("culture", "Bhaktapur heritage walk", 1200), a("food", "Newari food tasting", 900)]),
  D("bhutan", "Bhutan", "Bhutan", "Dzongs, prayer flags & pine valleys", "mix", ["mountains", "culture", "nature"], [3, 4, 5, 9, 10, 11], [5, 7], 18000, 7000, 1200,
    [a("mountains", "Tiger's Nest monastery hike", 1500), a("culture", "Punakha Dzong & suspension bridge", 500), a("nature", "Dochula Pass 108 chortens", 0), a("culture", "Thimphu weekend market", 0), a("adventure", "Mo Chhu river rafting", 3000), a("food", "Ema datshi & butter tea", 600)]),
  D("japan", "Tokyo & Kyoto", "Japan", "Neon nights & temple gardens", "mix", ["culture", "food", "nature", "nightlife"], [3, 4, 5, 10, 11], [7, 10], 55000, 12000, 3000,
    [a("culture", "Fushimi Inari early-morning walk", 0), a("food", "Tsukiji outer-market breakfast", 2500), a("nightlife", "Shibuya & Golden Gai evening", 3000), a("nature", "Arashiyama bamboo grove", 0), a("culture", "Tea ceremony in Gion", 3500), a("nature", "Mt Fuji & Hakone day trip", 7000), a("food", "Ramen & izakaya crawl", 3000)]),
  D("istanbul", "Istanbul & Cappadocia", "Türkiye", "Bazaars, mosques & balloon dawns", "mix", ["culture", "food", "adventure"], [4, 5, 6, 9, 10], [6, 8], 45000, 8000, 2200,
    [a("culture", "Hagia Sophia & Blue Mosque", 2500), a("food", "Kadıköy food walk", 2500), a("relax", "Bosphorus ferry at sunset", 300), a("adventure", "Cappadocia hot-air balloon", 18000), a("nature", "Rose Valley hike", 0), a("culture", "Grand Bazaar & spice market", 0), a("relax", "Traditional hammam", 3500)]),
  D("switzerland", "Swiss Alps", "Switzerland", "Glaciers, lakes & cog railways", "mix", ["mountains", "nature", "adventure", "relax"], [6, 7, 8, 9, 12, 1], [6, 9], 65000, 18000, 4000,
    [a("mountains", "Jungfraujoch excursion", 18000), a("nature", "Lauterbrunnen valley waterfalls", 0), a("adventure", "Paragliding over Interlaken", 15000), a("relax", "Lake Lucerne cruise", 5000), a("mountains", "Mt Titlis cable car", 8000), a("food", "Fondue dinner in Lucerne", 4000), a("nature", "Grindelwald First cliff walk", 6000)]),
];

const H = (id: string, name: string, rate: number, rating: number, area: string, perks: string[], kind: HotelKind): Hotel => ({ id, name, rate, rating, area, perks, photo: `/img/hotels/${kind}.jpg`, photoNote: "Representative photo" });
export const HOTELS: Record<string, Hotel[]> = {
  goa: [H("g1", "Palm Cove Beach Resort", 6500, 4.5, "Candolim", ["Pool", "Breakfast", "Beach access"], "resort"), H("g2", "Casa Fontainhas", 3800, 4.3, "Panjim", ["Heritage", "Café", "Walkable"], "heritage"), H("g3", "Shack & Sand Hostel", 1600, 4.1, "Anjuna", ["Social deck", "Bike rental"], "hostel"), H("g4", "Agonda Bluebay Villas", 5200, 4.6, "Agonda", ["Quiet", "Sea view", "Yoga deck"], "villa")],
  bali: [H("b1", "Ubud Jungle Villa", 9500, 4.7, "Ubud", ["Private pool", "Breakfast", "Spa"], "villa"), H("b2", "Canggu Surf House", 4800, 4.3, "Canggu", ["Surf school", "Pool"], "boutique"), H("b3", "Uluwatu Cliff Retreat", 12500, 4.8, "Uluwatu", ["Infinity pool", "Ocean view"], "resort"), H("b4", "Seminyak Courtyard", 6200, 4.4, "Seminyak", ["Beach-club pass", "Gym"], "city"), H("b5", "Rice Field Bungalows", 3200, 4.2, "Tegallalang", ["Terrace view", "Scooter hire"], "lodge")],
  manali: [H("m1", "Snowpeak Lodge", 4200, 4.4, "Old Manali", ["Heater", "Mountain view", "Breakfast"], "lodge"), H("m2", "Beas Riverside Cottages", 5600, 4.6, "Prini", ["Riverfront", "Bonfire"], "villa"), H("m3", "Mall Road Inn", 2600, 4.0, "Mall Road", ["Central", "Café"], "city"), H("m4", "Pine Hill Hostel", 1200, 4.2, "Vashisht", ["Common room", "Hot springs near"], "hostel")],
  jaipur: [H("j1", "Haveli Rajmahal", 7800, 4.6, "Old City", ["Heritage", "Courtyard pool", "Breakfast"], "heritage"), H("j2", "Pink City Boutique", 4300, 4.3, "C-Scheme", ["Rooftop", "Spa"], "boutique"), H("j3", "Amer View Stay", 3400, 4.2, "Amer", ["Fort view", "Dinner included"], "city"), H("j4", "Bazaar Backpackers", 1300, 4.0, "Johari Bazaar", ["Social", "Walkable"], "hostel")],
  dubai: [H("d1", "Marina Skyline Hotel", 14500, 4.6, "Dubai Marina", ["Pool", "Breakfast", "Metro"], "city"), H("d2", "Downtown Tower Suites", 21000, 4.8, "Downtown", ["Burj view", "Spa", "Gym"], "boutique"), H("d3", "Al Fahidi Courtyard Inn", 6500, 4.1, "Al Fahidi", ["Souk nearby", "Breakfast"], "heritage"), H("d4", "Palm Beach Resort", 26000, 4.9, "Palm Jumeirah", ["Private beach", "Infinity pool"], "resort")],
};
// Sample hotels for places without hand-written ones, priced from the destination's daily cost.
export const genericHotels = (place: string, perDay = 5000): Hotel[] => {
  const r = (n: number) => Math.round((n * perDay) / 5000 / 100) * 100;
  return [
    H("x1", `${place} Grand Hotel`, r(6000), 4.5, "City centre", ["Breakfast", "Pool", "Wi-Fi"], "city"),
    H("x2", `${place} Boutique Stay`, r(4000), 4.3, "Old town", ["Rooftop", "Walkable"], "boutique"),
    H("x3", `${place} Backpackers`, r(1500), 4.0, "Near transit", ["Social room", "Lockers"], "hostel"),
    H("x4", `The ${place} Retreat`, r(8500), 4.7, "Outskirts", ["Spa", "Private garden", "Quiet"], "resort"),
  ];
};
const genericActs = (p: string): Activity[] => [
  a("culture", `${p} old-town walking tour`, 600), a("food", `Local street-food crawl in ${p}`, 900), a("adventure", `Half-day adventure outing near ${p}`, 2500), a("relax", "Spa & slow afternoon", 2000), a("nightlife", `Evening out in ${p}`, 1500), a("nature", "Scenic viewpoint picnic", 400), a("culture", "Museum & market visit", 700), a("food", "Chef's table dinner", 2200), a("relax", "Sunset viewpoint", 0), a("adventure", "Guided day trip", 3000),
];
export const findDestination = (name: string): Destination => {
  const n = name.trim().slice(0, 40);
  return DESTINATIONS.find((d) => d.name.toLowerCase() === n.toLowerCase() || d.id === n.toLowerCase()) ??
    D("custom", n || "Your destination", "", "Your own pick", "mix", [], ALL, [3, 6], 6000, 6000, 1800, genericActs(n || "town"), "/img/dest/custom.jpg");
};
// Planning estimate per room-night by tier, scaled like the sample hotels by the destination's daily cost.
const TIER_RATE: Record<Tier, number> = { budget: 1500, mid: 4000, upscale: 7000, luxury: 12000 };
// Fallback for a real hotel when Google sends no photo (or it fails to load): a local, licensed photo of a hotel of that
// tier, labelled "Representative photo". Picked in deck order so it's stable across reloads and never repeats in a deck.
const LOOK: Record<Tier, HotelKind[]> = { luxury: ["resort", "villa", "heritage"], upscale: ["boutique", "heritage", "villa"], mid: ["city", "lodge", "boutique"], budget: ["hostel", "lodge", "city"] };
const KINDS: HotelKind[] = ["resort", "boutique", "city", "hostel", "heritage", "villa", "lodge"];
const real = (d: Destination): Hotel[] | undefined => {
  const used = new Set<HotelKind>();
  return REAL_HOTELS[d.id]?.map((h) => {
    const kind = [...LOOK[h.tier], ...KINDS].find((k) => !used.has(k)) ?? LOOK[h.tier][0];
    used.add(kind);
    return {
      id: h.id, name: h.name, area: h.area, placeId: h.placeId, tier: h.tier, perks: [], photo: `/img/hotels/${kind}.jpg`, photoNote: "Representative photo",
      rate: Math.round((TIER_RATE[h.tier] * d.perDay) / 5000 / 100) * 100,
    };
  });
};
const samples = (d: Destination) => HOTELS[d.id] ?? genericHotels(d.name, d.perDay);
export const hotelsFor = (d: Destination) => real(d) ?? samples(d);
// Saved trips may still point at a sample hotel that real properties replaced: keep resolving it.
export const findHotel = (d: Destination, id: string) => hotelsFor(d).find((h) => h.id === id) ?? samples(d).find((h) => h.id === id) ?? hotelsFor(d)[0];
export const PLACE_IDS = new Set(Object.values(REAL_HOTELS).flat().map((h) => h.placeId));
export const hasSampleHotels = (d: Destination) => !HOTELS[d.id];
export const estimate = (d: Destination, days: number) => d.transport + d.perDay * days;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthName = (m: number) => MONTHS[m - 1];
// Runs of consecutive months read as ranges ("Dec – Mar, May – Jun"), wrapping over the new year.
export const seasonLabel = ({ months: m }: Destination) => {
  if (m.length === 12) return "All year";
  const has = (x: number) => m.includes(((x + 11) % 12) + 1);
  const runs: number[][] = [];
  for (const s of m.filter((x) => !has(x - 1))) { const r = [s]; while (has(r.at(-1)! + 1) && r.length < 12) r.push((r.at(-1)! % 12) + 1); runs.push(r); }
  return runs.map((r) => (r.length > 1 ? `${monthName(r[0])} – ${monthName(r.at(-1)!)}` : monthName(r[0]))).join(", ");
};
export const MEMBERS = ["Aarav", "Meera", "Kabir"]; // demo-mode people who "join" the group
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
