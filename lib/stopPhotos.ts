// Photos of the actual stop, keyed "destinationId|activity title". Found through the place's own OpenStreetMap element
// (wikidata / wikimedia_commons tag) and kept only under free licences (CC BY, CC BY-SA, CC0, public domain).
// Shown with author and licence. Stops not listed have no verified photo.
export type StopPhoto = { url: string; author: string; license: string; page: string };
export const STOP_PHOTOS: Record<string, StopPhoto> = {
  "goa|Sunrise walk at Palolem": {
    "url": "https://upload.wikimedia.org/wikipedia/commons/e/ed/Palolem_beach.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "author": "Satyajit Nayak",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Palolem_beach.jpg"
  },
  "goa|Jet-ski & parasailing at Baga": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Foams_on_the_beach.jpg/960px-Foams_on_the_beach.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Gayatri Priyadarshini",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Foams_on_the_beach.jpg"
  },
  "goa|Old Goa churches & Fontainhas walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Church_of_St._Francis_Xavier%2C_old_goa.JPG/960px-Church_of_St._Francis_Xavier%2C_old_goa.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Sandeepsea",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Church_of_St._Francis_Xavier,_old_goa.JPG"
  },
  "goa|Sunset feni & seafood at Chapora": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Vagator_Fort%2C_Goa%2C_India%2C_Portuguese_military_outpost_fort.jpg/960px-Vagator_Fort%2C_Goa%2C_India%2C_Portuguese_military_outpost_fort.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Vagator_Fort,_Goa,_India,_Portuguese_military_outpost_fort.jpg"
  },
  "manali|Hadimba temple & Old Manali walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Hidimba_Devi_Temple%2C_Manali.jpg/960px-Hidimba_Devi_Temple%2C_Manali.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Rohan Pinto",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hidimba_Devi_Temple,_Manali.jpg"
  },
  "jaipur|City Palace & Jantar Mantar": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Jantar_Mantar_at_Jaipur.jpg/960px-Jantar_Mantar_at_Jaipur.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Knowledge Seeker",
    "license": "Public domain",
    "page": "https://commons.wikimedia.org/wiki/File:Jantar_Mantar_at_Jaipur.jpg"
  },
  "jaipur|Hawa Mahal & Johari Bazaar walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Chainwit.",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:East_facade_Hawa_Mahal_Jaipur_from_ground_level_(July_2022)_-_img_01.jpg"
  },
  "jaipur|Sunset at Panna Meena stepwell": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Monsoon_has_came_but_old_water_reserves_are_dray_because_it_not_a_good_monsoon_and_these_water_reserves_filled_with_rain_water_flowing_down_the_surrounding_hills_and_brought_to_these_reserves_by_channels_c_-_panoramio.jpg/960px-thumbnail.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "pradeep kumar chatte…",
    "license": "CC BY 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Monsoon_has_came_but_old_water_reserves_are_dray_because_it_not_a_good_monsoon_and_these_water_reserves_filled_with_rain_water_flowing_down_the_surrounding_hills_and_brought_to_these_reserves_by_channels_c_-_panoramio.jpg"
  },
  "kerala|Overnight houseboat on Vembanad Lake": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Vembanad_Lake_at_Kumarakom.jpg/960px-Vembanad_Lake_at_Kumarakom.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Rison Thumboor",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Vembanad_Lake_at_Kumarakom.jpg"
  },
  "kerala|Marari beach afternoon": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Marari_Beach_Sunset_01.JPG/960px-Marari_Beach_Sunset_01.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Mahendra M",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Marari_Beach_Sunset_01.JPG"
  },
  "kerala|Fort Kochi heritage walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Kochi%2C_Fishing_nets_2%2C_Kerala%2C_India.jpg/960px-Kochi%2C_Fishing_nets_2%2C_Kerala%2C_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kochi,_Fishing_nets_2,_Kerala,_India.jpg"
  },
  "kerala|Munnar tea-estate drive": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/960px-Munnar_Overview.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Kondephy",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Munnar_Overview.jpg"
  },
  "udaipur|Sunset boat on Lake Pichola": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Udaipur-Picholasee-02-2018-gje.jpg/960px-Udaipur-Picholasee-02-2018-gje.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Gerd Eichmann",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Udaipur-Picholasee-02-2018-gje.jpg"
  },
  "udaipur|Sajjangarh Monsoon Palace sunset": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Monsoon_Palace_%28cropped%29.jpg/960px-Monsoon_Palace_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Roshan Kumar (Photomylife)",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Monsoon_Palace_(cropped).jpg"
  },
  "varanasi|Sarnath day trip": {
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/78/Sarnath1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "author": "Unknown author",
    "license": "CC BY-SA 2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Sarnath1.jpg"
  },
  "ladakh|Khardung La drive": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Khardung_La_%28mountain_pass%29%2C_Ladakh%2C_North_India.jpg/960px-Khardung_La_%28mountain_pass%29%2C_Ladakh%2C_North_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Khardung_La_(mountain_pass),_Ladakh,_North_India.jpg"
  },
  "ladakh|Thiksey & Hemis monasteries": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Exquisite_Thiksey_Monestry-Ladakh-DSC_0405.jpg/960px-Exquisite_Thiksey_Monestry-Ladakh-DSC_0405.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Shashank Mehendale",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Exquisite_Thiksey_Monestry-Ladakh-DSC_0405.jpg"
  },
  "ladakh|Nubra dunes & camel ride": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Hundur_Gompa%2C_Numbra_valley%2C_Ladakh.jpg/960px-Hundur_Gompa%2C_Numbra_valley%2C_Ladakh.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Karunakar Rayker from India",
    "license": "CC BY-SA 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hundur_Gompa,_Numbra_valley,_Ladakh.jpg"
  },
  "ladakh|Leh old town & Shanti Stupa": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Leh%2C_Shanti_Stupa%2C_Ladakh%2C_India.jpg/960px-Leh%2C_Shanti_Stupa%2C_Ladakh%2C_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Leh,_Shanti_Stupa,_Ladakh,_India.jpg"
  },
  "andaman|Cellular Jail light & sound show": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Front_View_of_Cellular_Jail%2C_Port_Blair.JPG/960px-Front_View_of_Cellular_Jail%2C_Port_Blair.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Jomesh",
    "license": "CC BY 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Front_View_of_Cellular_Jail,_Port_Blair.JPG"
  },
  "andaman|Neil Island cycling & beach day": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Shaheed_Island%2C_Andaman_Islands%2C_Tropical_beach.jpg/960px-Shaheed_Island%2C_Andaman_Islands%2C_Tropical_beach.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Shaheed_Island,_Andaman_Islands,_Tropical_beach.jpg"
  },
  "darjeeling|Ghoom monastery & Japanese temple": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Samten_Choeling_Monastery_at_Ghoom_in_Darjeeling_district_03.jpg/960px-Samten_Choeling_Monastery_at_Ghoom_in_Darjeeling_district_03.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Amitabha Gupta",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Samten_Choeling_Monastery_at_Ghoom_in_Darjeeling_district_03.jpg"
  },
  "darjeeling|Batasia Loop walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Batasia_Loop_of_Darjeeling_Himalayan_Railway.jpg/960px-Batasia_Loop_of_Darjeeling_Himalayan_Railway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Vikramjit Kakati",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Batasia_Loop_of_Darjeeling_Himalayan_Railway.jpg"
  },
  "darjeeling|Glenary's breakfast & momos": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Glenary%27s_Darjeeling_%287168487905%29.jpg/960px-Glenary%27s_Darjeeling_%287168487905%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "shankar s. from Dubai, united arab emirates",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Glenary%27s_Darjeeling_(7168487905).jpg"
  },
  "hampi|Virupaksha & Vittala temples": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Inner_Courtyard_of_Virupaksha_Temple_at_Hampi.jpg/960px-Inner_Courtyard_of_Virupaksha_Temple_at_Hampi.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "AMITABHA GUPTA",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Inner_Courtyard_of_Virupaksha_Temple_at_Hampi.jpg"
  },
  "pondicherry|Auroville & Matrimandir viewpoint": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/The_drone_view_of_Auroville.jpg/960px-The_drone_view_of_Auroville.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "KalkiRaj",
    "license": "CC0",
    "page": "https://commons.wikimedia.org/wiki/File:The_drone_view_of_Auroville.jpg"
  },
  "meghalaya|Nohkalikai Falls viewpoint": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Nohkalikai_fall.JPG/960px-Nohkalikai_fall.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Sohel78bd at en.wikipedia",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Nohkalikai_fall.JPG"
  },
  "meghalaya|Mawlynnong village walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Mawlynnong_-_Cleanest_village_of_Asia_in_Meghalaya.jpg/960px-Mawlynnong_-_Cleanest_village_of_Asia_in_Meghalaya.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Madhumita Das",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mawlynnong_-_Cleanest_village_of_Asia_in_Meghalaya.jpg"
  },
  "bali|Uluwatu temple & Kecak dance": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Uluwatu_Temple.jpg/960px-Uluwatu_Temple.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "GeoffClarke",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Uluwatu_Temple.jpg"
  },
  "bali|Mount Batur sunrise trek": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Mount_Batur2.JPG/960px-Mount_Batur2.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Jnpet",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mount_Batur2.JPG"
  },
  "bali|Nusa Penida day trip": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Kelingking_Beach_%28T-Rex_Bay%29_of_Nusa_Penida%2C_Bali_%282025%29_-_img_11.jpg/960px-Kelingking_Beach_%28T-Rex_Bay%29_of_Nusa_Penida%2C_Bali_%282025%29_-_img_11.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Chainwit.",
    "license": "CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kelingking_Beach_(T-Rex_Bay)_of_Nusa_Penida,_Bali_(2025)_-_img_11.jpg"
  },
  "bali|Warung food tour in Ubud": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Maison_pr%C3%A8s_d%27Ubud_-_panoramio.jpg/960px-Maison_pr%C3%A8s_d%27Ubud_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Eric Bajart",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Maison_pr%C3%A8s_d%27Ubud_-_panoramio.jpg"
  },
  "dubai|Burj Khalifa At The Top": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Dubai_skyline_2015_%28crop%29.jpg/960px-Dubai_skyline_2015_%28crop%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Tim.Reckmann",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dubai_skyline_2015_(crop).jpg"
  },
  "dubai|Old Dubai souk & Al Fahidi food walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Al_Bastakiya_Dubai.jpg/960px-Al_Bastakiya_Dubai.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "jensimon7",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Al_Bastakiya_Dubai.jpg"
  },
  "dubai|Ski Dubai & indoor skydive": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/SkiDubai.JPG/960px-SkiDubai.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Frédéric VINEE",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:SkiDubai.JPG"
  },
  "dubai|Dubai Frame & Museum of the Future": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/DONIS_Dubai_Frame_Nighttime.jpg/960px-DONIS_Dubai_Frame_Nighttime.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Sachimo",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:DONIS_Dubai_Frame_Nighttime.jpg"
  },
  "dubai|Dubai Fountain evening stroll": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Dubai_Fountain_7.JPG/960px-Dubai_Fountain_7.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Nealt",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dubai_Fountain_7.JPG"
  },
  "phuket|Phi Phi islands speedboat day": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Isla_Ko_Phi_Phi_Don%2C_Tailandia%2C_2013-08-19%2C_DD_07.JPG/960px-Isla_Ko_Phi_Phi_Don%2C_Tailandia%2C_2013-08-19%2C_DD_07.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Diego Delso",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Isla_Ko_Phi_Phi_Don,_Tailandia,_2013-08-19,_DD_07.JPG"
  },
  "phuket|Railay rock-climbing taster": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Railay.jpg/960px-Railay.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Wendy Harman",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Railay.jpg"
  },
  "phuket|Phuket Old Town street food": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Phuket_old_town_%2852549766215%29.jpg/960px-Phuket_old_town_%2852549766215%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Mussi Katz from Israel",
    "license": "CC0",
    "page": "https://commons.wikimedia.org/wiki/File:Phuket_old_town_(52549766215).jpg"
  },
  "phuket|James Bond Island sea canoe": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Khao_Phing_Kan_%2814974551496%29.jpg/960px-Khao_Phing_Kan_%2814974551496%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Robert Haandrikman",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Khao_Phing_Kan_(14974551496).jpg"
  },
  "phuket|Big Buddha & Wat Chalong": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Phuket_Thailand_Big-Buddha-of-Phuket-05.jpg/960px-Phuket_Thailand_Big-Buddha-of-Phuket-05.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "CEphoto, Uwe Aranas",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Phuket_Thailand_Big-Buddha-of-Phuket-05.jpg"
  },
  "vietnam|Ha Long Bay overnight cruise": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Halong_Bay_in_Vietnam.jpg/960px-Halong_Bay_in_Vietnam.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Thomas Hirsch / User:Ravn",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Halong_Bay_in_Vietnam.jpg"
  },
  "singapore|Hawker-centre tasting at Lau Pa Sat": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Lau_Pa_Sat_Singapore_2.jpg/960px-Lau_Pa_Sat_Singapore_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "kallerna",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Lau_Pa_Sat_Singapore_2.jpg"
  },
  "singapore|Chinatown & Little India walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Pagoda_Street_Chinatown_Singapore.jpg/960px-Pagoda_Street_Chinatown_Singapore.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "kallerna",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Pagoda_Street_Chinatown_Singapore.jpg"
  },
  "singapore|Clarke Quay riverside evening": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Ne5_clarke_quay_exterior.jpg/960px-Ne5_clarke_quay_exterior.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "No machine-readable author provided. Calvin Teo assumed (based on copyright claims).",
    "license": "CC BY-SA 2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Ne5_clarke_quay_exterior.jpg"
  },
  "singapore|Sentosa & Universal Studios": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Universal_Studios_lake_%286952709373%29.jpg/960px-Universal_Studios_lake_%286952709373%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Ivan Bandura",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Universal_Studios_lake_(6952709373).jpg"
  },
  "singapore|Night Safari": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Night_Safari_entrance_2016.jpg/960px-Night_Safari_entrance_2016.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Orderinchaos",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Night_Safari_entrance_2016.jpg"
  },
  "singapore|Marina Bay light show": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Marina_Bay_Sands_Hotel_3_%2831345110894%29.jpg/960px-Marina_Bay_Sands_Hotel_3_%2831345110894%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Tony Hisgett from Birmingham, UK",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_Hotel_3_(31345110894).jpg"
  },
  "srilanka|Mirissa whale watching": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Mirissa-Plage_%283%29.jpg/960px-Mirissa-Plage_%283%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Ji-Elle",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mirissa-Plage_(3).jpg"
  },
  "srilanka|Yala safari": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Yala_Beach.jpg/960px-Yala_Beach.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Ranmith Welikala",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Yala_Beach.jpg"
  },
  "maldives|Local-island visit in Maafushi": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Maafushi_island.jpg/960px-Maafushi_island.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Nattu from Male', Maldives",
    "license": "CC BY 2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Maafushi_island.jpg"
  },
  "nepal|Kathmandu Durbar Square & Swayambhu": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Kathmandu-Durbar_Square-12-Mini-Vishnu-Pratapamalla-Jagannath-2013-gje.jpg/960px-Kathmandu-Durbar_Square-12-Mini-Vishnu-Pratapamalla-Jagannath-2013-gje.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Gerd Eichmann",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kathmandu-Durbar_Square-12-Mini-Vishnu-Pratapamalla-Jagannath-2013-gje.jpg"
  },
  "nepal|Bhaktapur heritage walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/View_of_Bhaktapur_Durbar_Square.jpg/960px-View_of_Bhaktapur_Durbar_Square.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Bikram Pratap Singh",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:View_of_Bhaktapur_Durbar_Square.jpg"
  },
  "bhutan|Punakha Dzong & suspension bridge": {
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/02/PunakhaDzongInSpring.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "author": "Jean-Marie Hullot",
    "license": "CC BY 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:PunakhaDzongInSpring.jpg"
  },
  "bhutan|Dochula Pass 108 chortens": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Dachula_pass_108_stupas.jpg/960px-Dachula_pass_108_stupas.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Nvvchar",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dachula_pass_108_stupas.jpg"
  },
  "japan|Fushimi Inari early-morning walk": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Fushimiinari-taisha%2C_naihaiden-1.jpg/960px-Fushimiinari-taisha%2C_naihaiden-1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Saigen Jiro",
    "license": "CC0",
    "page": "https://commons.wikimedia.org/wiki/File:Fushimiinari-taisha,_naihaiden-1.jpg"
  },
  "japan|Tsukiji outer-market breakfast": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/2018_Tsukiji_fish_market.jpg/960px-2018_Tsukiji_fish_market.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Kakidai",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:2018_Tsukiji_fish_market.jpg"
  },
  "japan|Shibuya & Golden Gai evening": {
    "url": "https://upload.wikimedia.org/wikipedia/commons/d/d6/Shinjuku_Golden_Gai.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "author": "てらたにこういち",
    "license": "CC BY 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Shinjuku_Golden_Gai.jpg"
  },
  "japan|Arashiyama bamboo grove": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/2021_Sagano_Bamboo_forest_in_Arashiyama%2C_Kyoto%2C_Japan.jpg/960px-2021_Sagano_Bamboo_forest_in_Arashiyama%2C_Kyoto%2C_Japan.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Naokijp",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:2021_Sagano_Bamboo_forest_in_Arashiyama,_Kyoto,_Japan.jpg"
  },
  "japan|Tea ceremony in Gion": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Gion.jpg/960px-Gion.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Andreas Tack",
    "license": "Public domain",
    "page": "https://commons.wikimedia.org/wiki/File:Gion.jpg"
  },
  "japan|Mt Fuji & Hakone day trip": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/161223_Owakudani_Hakone_Japan08s3.jpg/960px-161223_Owakudani_Hakone_Japan08s3.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "663highland",
    "license": "CC BY 2.5",
    "page": "https://commons.wikimedia.org/wiki/File:161223_Owakudani_Hakone_Japan08s3.jpg"
  },
  "istanbul|Hagia Sophia & Blue Mosque": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Hagia_Sophia_Mars_2013.jpg/960px-Hagia_Sophia_Mars_2013.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Arild Vågen",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Mars_2013.jpg"
  },
  "switzerland|Paragliding over Interlaken": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Interlaken01.JPG/960px-Interlaken01.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Paebi",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Interlaken01.JPG"
  },
  "switzerland|Lake Lucerne cruise": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Landungsbr%C3%BCcke_Meilihalle_Luzern_LU_20170319-jag9889_%28cropped%29.jpg/960px-Landungsbr%C3%BCcke_Meilihalle_Luzern_LU_20170319-jag9889_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "Jag9889",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Landungsbr%C3%BCcke_Meilihalle_Luzern_LU_20170319-jag9889_(cropped).jpg"
  },
  "switzerland|Mt Titlis cable car": {
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/05/TitlisVonSchoneggGesehen.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "author": "Mussklprozz",
    "license": "CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:TitlisVonSchoneggGesehen.jpg"
  },
  "switzerland|Fondue dinner in Lucerne": {
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/00_0055_Buildings_in_Lucerne.jpg/960px-00_0055_Buildings_in_Lucerne.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "author": "W. Bulach",
    "license": "CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:00_0055_Buildings_in_Lucerne.jpg"
  }
};
