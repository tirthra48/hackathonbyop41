// Map coordinates, keyed by destination id, then by hotel area or activity title (exactly as in lib/data.ts).
// Every point was looked up on OpenStreetMap (Nominatim) and checked by hand; `osm` is the matched element.
// Arrival = the usual airport or station for the trip (a suggestion, not a booked route). Anything not listed gets no pin.
export type Pt = { lat: number; lng: number; place: string; osm: string };

export const PLACES: Record<string, { arrival?: Pt; areas: Record<string, Pt>; stops: Record<string, Pt> }> = {
  goa: {
    arrival: { lat: 15.3806, lng: 73.8317, place: "Goa International Airport (Dabolim)", osm: "way/91549529" },
    areas: {
      "Candolim": { lat: 15.5202, lng: 73.7659, place: "Candolim", osm: "node/1688110016" },
      "Panjim": { lat: 15.499, lng: 73.8282, place: "Panjim", osm: "relation/21793032" },
      "Anjuna": { lat: 15.5851, lng: 73.7416, place: "Anjuna", osm: "relation/18055283" },
      "Agonda": { lat: 15.0423, lng: 73.9865, place: "Agonda", osm: "way/128594641" },
    },
    stops: {
      "Sunrise walk at Palolem": { lat: 15.0093, lng: 74.0242, place: "Palolem Beach", osm: "relation/8111859" },
      "Jet-ski & parasailing at Baga": { lat: 15.5574, lng: 73.751, place: "Baga Beach", osm: "relation/6423947" },
      "Old Goa churches & Fontainhas walk": { lat: 15.5007, lng: 73.9117, place: "Basilica of Bom Jesus", osm: "relation/3569663" },
      "Fish-thali crawl in Panjim": { lat: 15.499, lng: 73.8282, place: "Panaji", osm: "relation/21793032" },
      "Silent-disco night at Anjuna": { lat: 15.5761, lng: 73.7402, place: "Anjuna Beach", osm: "way/128565248" },
      "Dolphin cruise & Butterfly Beach kayak": { lat: 15.0195, lng: 74.0016, place: "Butterfly Beach", osm: "way/409238682" },
      "Sunset feni & seafood at Chapora": { lat: 15.606, lng: 73.7363, place: "Chapora Fort", osm: "relation/15959326" },
      "Hidden-cove picnic at Agonda": { lat: 15.0423, lng: 73.9865, place: "Agonda Beach", osm: "way/128594641" },
    },
  },
  manali: {
    arrival: { lat: 31.8761, lng: 77.155, place: "Kullu–Manali Airport (Bhuntar)", osm: "way/62066008" },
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
  jaipur: {
    arrival: { lat: 26.8281, lng: 75.808, place: "Jaipur International Airport", osm: "way/28719635" },
    areas: {
      "Old City": { lat: 26.923, lng: 75.8268, place: "Old City", osm: "node/8044083223" },
      "C-Scheme": { lat: 26.9129, lng: 75.8086, place: "C-Scheme", osm: "node/10904798522" },
      "Amer": { lat: 26.9885, lng: 75.8595, place: "Amer", osm: "node/8043906205" },
      "Johari Bazaar": { lat: 26.9193, lng: 75.8257, place: "Johari Bazaar", osm: "way/170101100" },
    },
    stops: {
      "Amber Fort sunrise tour": { lat: 26.9861, lng: 75.8501, place: "Amber Fort", osm: "relation/2591473" },
      "City Palace & Jantar Mantar": { lat: 26.9248, lng: 75.8245, place: "Jantar Mantar", osm: "way/102879535" },
      "Hawa Mahal & Johari Bazaar walk": { lat: 26.9239, lng: 75.8269, place: "Hawa Mahal", osm: "node/542886858" },
      "Rooftop dinner at Nahargarh": { lat: 26.94, lng: 75.8165, place: "Nahargarh Fort", osm: "node/4394275790" },
      "Sunset at Panna Meena stepwell": { lat: 26.9912, lng: 75.8512, place: "Panna Meena", osm: "way/410063780" },
    },
  },
  kerala: {
    arrival: { lat: 10.1545, lng: 76.3925, place: "Cochin International Airport", osm: "way/254099650" },
    areas: {},
    stops: {
      "Overnight houseboat on Vembanad Lake": { lat: 9.5949, lng: 76.3942, place: "Vembanad Lake", osm: "relation/20298114" },
      "Village canoe ride in Kuttanad": { lat: 9.4507, lng: 76.4308, place: "Kuttanad", osm: "relation/10124508" },
      "Kathakali performance in Kochi": { lat: 9.9639, lng: 76.2428, place: "Kerala Kathakali Centre", osm: "way/389522750" },
      "Marari beach afternoon": { lat: 9.6032, lng: 76.298, place: "Marari Beach", osm: "way/622418623" },
      "Fort Kochi heritage walk": { lat: 9.9676, lng: 76.2422, place: "Fort Kochi", osm: "node/1023203445" },
      "Munnar tea-estate drive": { lat: 10.087, lng: 77.0601, place: "Munnar", osm: "node/3870703092" },
    },
  },
  rishikesh: {
    arrival: { lat: 30.1922, lng: 78.19, place: "Dehradun Airport (Jolly Grant)", osm: "way/142216652" },
    areas: {},
    stops: {
      "White-water rafting from Shivpuri": { lat: 30.1381, lng: 78.3922, place: "Shivpuri", osm: "node/7886624339" },
      "Ganga aarti at Triveni Ghat": { lat: 30.1036, lng: 78.3049, place: "Triveni Ghat", osm: "way/268608158" },
      "Bungee jump at Mohan Chatti": { lat: 30.063, lng: 78.3871, place: "Mohanchatti", osm: "node/7888719806" },
      "Café trail in Tapovan": { lat: 30.1297, lng: 78.3221, place: "Tapovan", osm: "node/3821187543" },
    },
  },
  udaipur: {
    arrival: { lat: 24.6174, lng: 73.8942, place: "Maharana Pratap Airport", osm: "relation/13738248" },
    areas: {},
    stops: {
      "Sunset boat on Lake Pichola": { lat: 24.5696, lng: 73.6722, place: "Lake Pichola", osm: "relation/1543661" },
      "City Palace museum": { lat: 24.5761, lng: 73.6836, place: "City Palace", osm: "way/31831854" },
      "Bagore ki Haveli folk show": { lat: 24.5797, lng: 73.6824, place: "Bagore ki Haveli", osm: "node/7332544542" },
      "Sajjangarh Monsoon Palace sunset": { lat: 24.5932, lng: 73.6395, place: "Monsoon Palace", osm: "way/111334933" },
    },
  },
  varanasi: {
    arrival: { lat: 25.451, lng: 82.8636, place: "Lal Bahadur Shastri International Airport", osm: "way/26648704" },
    areas: {},
    stops: {
      "Sarnath day trip": { lat: 25.3776, lng: 83.0276, place: "Sarnath", osm: "node/245732958" },
      "Assi ghat morning music": { lat: 25.289, lng: 83.007, place: "Assi Ghat", osm: "node/11690114769" },
    },
  },
  ladakh: {
    arrival: { lat: 34.1353, lng: 77.5471, place: "Leh airport (Kushok Bakula Rimpochee)", osm: "way/104798732" },
    areas: {},
    stops: {
      "Khardung La drive": { lat: 34.2787, lng: 77.6047, place: "Khardung La", osm: "node/2592572318" },
      "Pangong Tso overnight": { lat: 33.9077, lng: 78.4573, place: "Spangmik", osm: "node/342114930" },
      "Thiksey & Hemis monasteries": { lat: 34.0566, lng: 77.6667, place: "Thiksey Monastery", osm: "way/186122436" },
      "Nubra dunes & camel ride": { lat: 34.5841, lng: 77.4718, place: "Hunder", osm: "node/342116932" },
      "Leh old town & Shanti Stupa": { lat: 34.1738, lng: 77.5749, place: "Shanti Stupa", osm: "way/167574960" },
    },
  },
  andaman: {
    arrival: { lat: 11.6409, lng: 92.7305, place: "Port Blair airport (Veer Savarkar)", osm: "way/26775725" },
    areas: {},
    stops: {
      "Radhanagar Beach sunset": { lat: 11.9827, lng: 92.9571, place: "Radhanagar Beach", osm: "relation/6047179" },
      "Elephant Beach snorkelling": { lat: 12.0101, lng: 92.948, place: "Elephant Beach", osm: "relation/10384999" },
      "Cellular Jail light & sound show": { lat: 11.6744, lng: 92.7478, place: "Cellular Jail", osm: "way/1101216326" },
      "Neil Island cycling & beach day": { lat: 11.8314, lng: 93.0419, place: "Shaheed Dweep", osm: "way/22825672" },
    },
  },
  darjeeling: {
    arrival: { lat: 26.6818, lng: 88.3301, place: "Bagdogra Airport", osm: "way/116650292" },
    areas: {},
    stops: {
      "Tiger Hill sunrise": { lat: 26.9949, lng: 88.2853, place: "Tiger Hill", osm: "way/350317405" },
      "Toy-train joyride": { lat: 27.038, lng: 88.2632, place: "Darjeeling railway station", osm: "way/348921854" },
      "Ghoom monastery & Japanese temple": { lat: 27.0118, lng: 88.2503, place: "Ghoom Monastery", osm: "node/4157227123" },
      "Batasia Loop walk": { lat: 27.0167, lng: 88.2471, place: "Batasia Loop", osm: "node/343394666" },
      "Glenary's breakfast & momos": { lat: 27.043, lng: 88.2669, place: "Glenary's", osm: "node/2084522610" },
      "Ropeway over the tea gardens": { lat: 27.0714, lng: 88.2548, place: "Darjeeling Ropeway", osm: "way/671169695" },
    },
  },
  coorg: {
    arrival: { lat: 12.9546, lng: 74.8847, place: "Mangaluru International Airport", osm: "way/26346595" },
    areas: {},
    stops: {
      "Abbey Falls & coffee-estate walk": { lat: 12.5222, lng: 75.7391, place: "Abbey Falls", osm: "node/4090604859" },
      "Mandalpatti jeep ride": { lat: 12.5461, lng: 75.7019, place: "Mandalpatti", osm: "node/2633689081" },
      "Namdroling Golden Temple": { lat: 12.4305, lng: 75.9667, place: "Namdroling Monastery", osm: "way/389045744" },
      "Raja's Seat sunset": { lat: 12.4142, lng: 75.737, place: "Raja Seat", osm: "way/92456403" },
    },
  },
  hampi: {
    arrival: { lat: 15.2865, lng: 76.3866, place: "Hosapete Junction (railway)", osm: "node/1561036161" },
    areas: {},
    stops: {
      "Virupaksha & Vittala temples": { lat: 15.3352, lng: 76.4587, place: "Virupaksha Temple", osm: "way/450194541" },
      "Matanga Hill sunrise": { lat: 15.3316, lng: 76.4684, place: "Matanga Hill", osm: "node/340354760" },
      "Royal Enclosure & Lotus Mahal by bike": { lat: 15.3203, lng: 76.4714, place: "Lotus Mahal", osm: "way/931092275" },
    },
  },
  pondicherry: {
    arrival: { lat: 12.9934, lng: 80.1726, place: "Chennai International Airport", osm: "way/23633604" },
    areas: {},
    stops: {
      "White Town heritage walk": { lat: 11.9336, lng: 79.8347, place: "Bharathi Park", osm: "node/5267562519" },
      "Paradise Beach by boat": { lat: 11.8698, lng: 79.8199, place: "Paradise Beach", osm: "way/326909927" },
      "Auroville & Matrimandir viewpoint": { lat: 12.007, lng: 79.8106, place: "Matrimandir", osm: "way/45781323" },
      "Promenade sunrise & café breakfast": { lat: 11.9322, lng: 79.8361, place: "Promenade Beach", osm: "node/10657324566" },
    },
  },
  meghalaya: {
    arrival: { lat: 26.1114, lng: 91.5831, place: "Guwahati airport (Lokpriya Gopinath Bordoloi)", osm: "way/130513487" },
    areas: {},
    stops: {
      "Double-decker root bridge trek": { lat: 25.251, lng: 91.6714, place: "Nongriat", osm: "node/3933644721" },
      "Nohkalikai Falls viewpoint": { lat: 25.2757, lng: 91.6866, place: "Nohkalikai Falls", osm: "node/3933644720" },
      "Caving at Mawsmai": { lat: 25.2426, lng: 91.7313, place: "Mawsmai (village at the cave)", osm: "node/4571353823" },
      "Dawki clear-river boat ride": { lat: 25.1856, lng: 92.0216, place: "Dawki", osm: "node/830103865" },
      "Mawlynnong village walk": { lat: 25.202, lng: 91.9155, place: "Mawlynnong", osm: "node/3178190161" },
      "Laitlum canyon sunset": { lat: 25.4488, lng: 91.9114, place: "Laitlum", osm: "node/5380914438" },
    },
  },
  bali: {
    arrival: { lat: -8.7465, lng: 115.1674, place: "Bali airport (Ngurah Rai)", osm: "way/82162575" },
    areas: {
      "Ubud": { lat: -8.517, lng: 115.2551, place: "Ubud", osm: "relation/17824715" },
      "Canggu": { lat: -8.6399, lng: 115.1436, place: "Canggu", osm: "relation/17840125" },
      "Uluwatu": { lat: -8.8208, lng: 115.1136, place: "Uluwatu", osm: "relation/20447936" },
      "Seminyak": { lat: -8.6899, lng: 115.1668, place: "Seminyak", osm: "relation/7760995" },
      "Tegallalang": { lat: -8.4493, lng: 115.2809, place: "Tegallalang", osm: "relation/20447260" },
    },
    stops: {
      "Tegallalang rice terrace sunrise": { lat: -8.4285, lng: 115.2799, place: "Tegallalang Rice Terrace", osm: "way/1353154625" },
      "Uluwatu temple & Kecak dance": { lat: -8.8294, lng: 115.0843, place: "Pura Luhur Uluwatu", osm: "way/707659668" },
      "Surf lesson at Canggu": { lat: -8.6595, lng: 115.1301, place: "Batu Bolong Beach", osm: "node/10703647325" },
      "Mount Batur sunrise trek": { lat: -8.2394, lng: 115.378, place: "Mount Batur", osm: "node/292801401" },
      "Beach-club evening in Seminyak": { lat: -8.6849, lng: 115.1528, place: "Seminyak Beach", osm: "relation/17822273" },
      "Nusa Penida day trip": { lat: -8.7456, lng: 115.5347, place: "Nusa Penida", osm: "relation/3236970" },
      "Warung food tour in Ubud": { lat: -8.517, lng: 115.2551, place: "Ubud", osm: "relation/17824715" },
    },
  },
  dubai: {
    arrival: { lat: 25.2515, lng: 55.3667, place: "Dubai International Airport", osm: "way/1429712446" },
    areas: {
      "Dubai Marina": { lat: 25.0786, lng: 55.1353, place: "Dubai Marina", osm: "relation/11912728" },
      "Downtown": { lat: 25.1948, lng: 55.2782, place: "Downtown", osm: "way/1012139061" },
      "Al Fahidi": { lat: 25.2642, lng: 55.3002, place: "Al Fahidi", osm: "way/542042595" },
      "Palm Jumeirah": { lat: 25.1173, lng: 55.1351, place: "Palm Jumeirah", osm: "way/874795235" },
    },
    stops: {
      "Burj Khalifa At The Top": { lat: 25.197, lng: 55.2741, place: "Burj Khalifa", osm: "way/446646206" },
      "Old Dubai souk & Al Fahidi food walk": { lat: 25.2642, lng: 55.3002, place: "Al Fahidi Historical Neighbourhood", osm: "way/542042595" },
      "Jumeirah beach & Kite Beach day": { lat: 25.163, lng: 55.2067, place: "Kite Beach", osm: "way/89658654" },
      "Marina yacht dinner cruise": { lat: 25.0786, lng: 55.1353, place: "Dubai Marina", osm: "relation/11912728" },
      "Ski Dubai & indoor skydive": { lat: 25.1174, lng: 55.1981, place: "Ski Dubai", osm: "way/93632515" },
      "Dubai Frame & Museum of the Future": { lat: 25.2355, lng: 55.3004, place: "Dubai Frame", osm: "way/386649647" },
      "Dubai Fountain evening stroll": { lat: 25.1951, lng: 55.2752, place: "Dubai Fountain", osm: "relation/15670582" },
    },
  },
  phuket: {
    arrival: { lat: 8.1101, lng: 98.3058, place: "Phuket International Airport", osm: "relation/20416548" },
    areas: {},
    stops: {
      "Phi Phi islands speedboat day": { lat: 7.7522, lng: 98.7767, place: "Ko Phi Phi Don", osm: "relation/6099581" },
      "Railay rock-climbing taster": { lat: 8.0115, lng: 98.8378, place: "Railay Beach", osm: "relation/18543708" },
      "Phuket Old Town street food": { lat: 7.8848, lng: 98.3892, place: "Phuket Old Town", osm: "node/4395955589" },
      "Bangla Road evening": { lat: 7.8936, lng: 98.2966, place: "Bangla Road", osm: "way/30760367" },
      "James Bond Island sea canoe": { lat: 8.2746, lng: 98.5009, place: "Khao Phing Kan", osm: "way/23492416" },
      "Big Buddha & Wat Chalong": { lat: 7.8277, lng: 98.3128, place: "Big Buddha", osm: "way/242673270" },
    },
  },
  vietnam: {
    arrival: { lat: 21.2189, lng: 105.8045, place: "Hanoi airport (Noi Bai)", osm: "relation/20136775" },
    areas: {},
    stops: {
      "Ha Long Bay overnight cruise": { lat: 20.9084, lng: 107.0683, place: "Ha Long Bay", osm: "node/2707025319" },
      "Old Quarter & Hoan Kiem Lake": { lat: 21.0288, lng: 105.8525, place: "Hoan Kiem Lake", osm: "relation/198437" },
      "Kayaking in Lan Ha Bay": { lat: 20.7516, lng: 107.1043, place: "Lan Ha Bay", osm: "node/4858968321" },
      "Ninh Binh boat ride & bike": { lat: 20.2544, lng: 105.9173, place: "Trang An", osm: "way/251446005" },
      "Water-puppet show": { lat: 21.0317, lng: 105.8535, place: "Thang Long Water Puppet Theatre", osm: "way/1190941789" },
    },
  },
  singapore: {
    arrival: { lat: 1.3511, lng: 103.9894, place: "Singapore Changi Airport", osm: "way/174037464" },
    areas: {},
    stops: {
      "Gardens by the Bay & Supertree show": { lat: 1.2811, lng: 103.865, place: "Gardens by the Bay", osm: "relation/10231144" },
      "Hawker-centre tasting at Lau Pa Sat": { lat: 1.2806, lng: 103.8505, place: "Lau Pa Sat", osm: "way/45098520" },
      "Chinatown & Little India walk": { lat: 1.28, lng: 103.8437, place: "Chinatown", osm: "relation/19910170" },
      "Clarke Quay riverside evening": { lat: 1.2888, lng: 103.8466, place: "Clarke Quay", osm: "node/213152559" },
      "Sentosa & Universal Studios": { lat: 1.2542, lng: 103.8227, place: "Universal Studios Singapore", osm: "way/95756945" },
      "Night Safari": { lat: 1.4014, lng: 103.789, place: "Night Safari", osm: "way/262885924" },
      "Marina Bay light show": { lat: 1.2837, lng: 103.8607, place: "Marina Bay Sands", osm: "node/4302905987" },
    },
  },
  srilanka: {
    arrival: { lat: 7.1789, lng: 79.8857, place: "Colombo airport (Bandaranaike)", osm: "way/183539977" },
    areas: {},
    stops: {
      "Little Adam's Peak hike": { lat: 6.8651, lng: 81.063, place: "Little Adam's Peak", osm: "node/1105822211" },
      "Sigiriya rock fortress": { lat: 7.9567, lng: 80.7599, place: "Sigiriya", osm: "node/4366143463" },
      "Mirissa whale watching": { lat: 5.9494, lng: 80.4558, place: "Mirissa", osm: "node/50769618" },
      "Galle Fort sunset walk": { lat: 6.0305, lng: 80.2169, place: "Galle Fort", osm: "node/12600751302" },
      "Yala safari": { lat: 6.571, lng: 81.5073, place: "Yala National Park", osm: "relation/16908453" },
    },
  },
  maldives: {
    arrival: { lat: 4.1962, lng: 73.5301, place: "Velana International Airport", osm: "way/747440857" },
    areas: {},
    stops: {
      "Local-island visit in Maafushi": { lat: 3.9412, lng: 73.49, place: "Maafushi", osm: "relation/9328389" },
    },
  },
  nepal: {
    arrival: { lat: 27.6939, lng: 85.3582, place: "Tribhuvan International Airport", osm: "way/118505122" },
    areas: {},
    stops: {
      "Kathmandu Durbar Square & Swayambhu": { lat: 27.7043, lng: 85.3066, place: "Kathmandu Durbar Square", osm: "relation/21498033" },
      "Sarangkot sunrise over Annapurna": { lat: 28.2445, lng: 83.9477, place: "Sarangkot", osm: "node/3485963129" },
      "Paragliding over Phewa Lake": { lat: 28.2117, lng: 83.9488, place: "Phewa Lake", osm: "relation/8202581" },
      "Phewa Lake boating": { lat: 28.2117, lng: 83.9488, place: "Phewa Lake", osm: "relation/8202581" },
      "Australian Camp day hike": { lat: 28.3045, lng: 83.8283, place: "Australian Camp", osm: "node/1366597402" },
      "Bhaktapur heritage walk": { lat: 27.6722, lng: 85.4279, place: "Bhaktapur Durbar Square", osm: "way/1192827651" },
    },
  },
  bhutan: {
    arrival: { lat: 27.4032, lng: 89.4234, place: "Paro International Airport", osm: "relation/12293849" },
    areas: {},
    stops: {
      "Tiger's Nest monastery hike": { lat: 27.4919, lng: 89.3634, place: "Paro Taktsang", osm: "way/913509218" },
      "Punakha Dzong & suspension bridge": { lat: 27.5823, lng: 89.8632, place: "Punakha Dzong", osm: "relation/6315124" },
      "Dochula Pass 108 chortens": { lat: 27.4901, lng: 89.749, place: "Dochula", osm: "node/2023662202" },
      "Thimphu weekend market": { lat: 27.4757, lng: 89.6413, place: "Centenary Farmers Market", osm: "way/188008951" },
    },
  },
  japan: {
    arrival: { lat: 35.5457, lng: 139.7761, place: "Tokyo Haneda Airport", osm: "relation/17864987" },
    areas: {},
    stops: {
      "Fushimi Inari early-morning walk": { lat: 34.9675, lng: 135.7797, place: "Fushimi Inari Taisha", osm: "way/96291583" },
      "Tsukiji outer-market breakfast": { lat: 35.6654, lng: 139.7705, place: "Tsukiji Outer Market", osm: "way/606978548" },
      "Shibuya & Golden Gai evening": { lat: 35.694, lng: 139.7047, place: "Shinjuku Golden Gai", osm: "relation/16562139" },
      "Arashiyama bamboo grove": { lat: 35.0167, lng: 135.6711, place: "Arashiyama Bamboo Grove", osm: "relation/17656638" },
      "Tea ceremony in Gion": { lat: 35.0047, lng: 135.7784, place: "Gion", osm: "relation/9541222" },
      "Mt Fuji & Hakone day trip": { lat: 35.2324, lng: 139.1069, place: "Hakone", osm: "relation/2689439" },
    },
  },
  istanbul: {
    arrival: { lat: 41.2749, lng: 28.7323, place: "Istanbul Airport", osm: "way/812730062" },
    areas: {},
    stops: {
      "Hagia Sophia & Blue Mosque": { lat: 41.0085, lng: 28.98, place: "Hagia Sophia", osm: "way/109862851" },
      "Kadıköy food walk": { lat: 40.9913, lng: 29.0246, place: "Kadıköy", osm: "relation/1276548" },
      "Cappadocia hot-air balloon": { lat: 38.6421, lng: 34.8296, place: "Göreme", osm: "relation/1774221" },
      "Rose Valley hike": { lat: 38.6511, lng: 34.8562, place: "Güllüdere (Rose Valley)", osm: "node/364418788" },
      "Grand Bazaar & spice market": { lat: 41.011, lng: 28.968, place: "Grand Bazaar", osm: "way/303807317" },
    },
  },
  switzerland: {
    arrival: { lat: 47.4634, lng: 8.5534, place: "Zurich Airport", osm: "relation/13368029" },
    areas: {},
    stops: {
      "Jungfraujoch excursion": { lat: 46.5476, lng: 7.979, place: "Jungfraujoch", osm: "node/240120705" },
      "Lauterbrunnen valley waterfalls": { lat: 46.5939, lng: 7.9078, place: "Lauterbrunnen", osm: "relation/1682529" },
      "Paragliding over Interlaken": { lat: 46.6855, lng: 7.8585, place: "Interlaken", osm: "relation/1682493" },
      "Lake Lucerne cruise": { lat: 47.0513, lng: 8.3101, place: "Lucerne boat pier (Bahnhofquai)", osm: "way/115606613" },
      "Mt Titlis cable car": { lat: 46.772, lng: 8.4378, place: "Titlis", osm: "node/26864921" },
      "Fondue dinner in Lucerne": { lat: 47.0521, lng: 8.3058, place: "Lucerne", osm: "relation/1682891" },
      "Grindelwald First cliff walk": { lat: 46.6358, lng: 7.9889, place: "Grindelwald First", osm: "way/456009765" },
    },
  },
};

// Custom destinations: one lookup of the place itself, for an approximate centre pin. null when not found.
// shortcut: public Nominatim (about 1 request/second, no key); move to our own geocoder or cache if traffic grows.
export async function findPlace(name: string): Promise<Pt | null> {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(name)}`);
    const [p] = (await r.json()) as { lat: string; lon: string; display_name: string; osm_type: string; osm_id: number }[];
    return p ? { lat: +p.lat, lng: +p.lon, place: p.display_name.split(",").slice(0, 3).join(","), osm: `${p.osm_type}/${p.osm_id}` } : null;
  } catch { return null; }
}
