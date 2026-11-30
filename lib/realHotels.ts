// Real properties, written by `npm run places:lookup` after a hand check against Google Maps.
// Stored per Google's terms: only the Place ID plus our own label, locality and planning tier. Name, address
// and photo are fetched live (server/places.ts). Tier sets a planning estimate, never the property's price.
export type Tier = "budget" | "mid" | "upscale" | "luxury";
export type RealHotel = { id: string; placeId: string; name: string; area: string; tier: Tier };
export const REAL_HOTELS: Record<string, RealHotel[]> = {
  "kerala": [
    {
      "id": "r1",
      "placeId": "ChIJhwgSEWuACDsRP6kAS6wxk3Y",
      "name": "Kumarakom Lake Resort",
      "area": "Kumarakom",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJn2wrpmSECDsRGNYQpEOYw54",
      "name": "Ramada by Wyndham Alleppey",
      "area": "Alappuzha",
      "tier": "upscale"
    },
    {
      "id": "r4",
      "placeId": "ChIJq6qqqj9tCDsRZ76_EC8xoK8",
      "name": "Brunton Boatyard",
      "area": "Fort Kochi",
      "tier": "luxury"
    },
    {
      "id": "r5",
      "placeId": "ChIJS8gN4_CECDsRSU0iMf6zxTs",
      "name": "Punnamada Resort",
      "area": "Alappuzha",
      "tier": "upscale"
    }
  ],
  "goa": [
    {
      "id": "r1",
      "placeId": "ChIJPQnGcnXBvzsR73NIGgtOscI",
      "name": "Taj Fort Aguada Resort & Spa",
      "area": "Candolim",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJa2LjQYXAvzsRBvsSgLJtPCI",
      "name": "Panjim Inn",
      "area": "Panjim",
      "tier": "mid"
    },
    {
      "id": "r3",
      "placeId": "ChIJ3x04-Y_pvzsRV9HALRpAyAI",
      "name": "Zostel Goa Anjuna",
      "area": "Anjuna",
      "tier": "budget"
    }
  ],
  "manali": [
    {
      "id": "r1",
      "placeId": "ChIJVV7lKOOHBDkRHXMagl8SRV8",
      "name": "The Himalayan",
      "area": "Manali",
      "tier": "upscale"
    },
    {
      "id": "r2",
      "placeId": "ChIJi8RwajaKBDkRVagi42t9QBQ",
      "name": "Span Resort and Spa",
      "area": "Manali",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJsw73PPeHBDkRyujaz4OFgKk",
      "name": "Johnson Lodge",
      "area": "Manali",
      "tier": "mid"
    },
    {
      "id": "r4",
      "placeId": "ChIJVZVrJmaHBDkRLcYGVn4RTUQ",
      "name": "Zostel Manali",
      "area": "Old Manali",
      "tier": "budget"
    }
  ],
  "jaipur": [
    {
      "id": "r1",
      "placeId": "ChIJxQqXeB-0bTkRHId_W2Lvng4",
      "name": "Rambagh Palace",
      "area": "Jaipur",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJRb544jCxbTkRxog-ltfNj7o",
      "name": "Samode Haveli",
      "area": "Old City",
      "tier": "upscale"
    },
    {
      "id": "r3",
      "placeId": "ChIJ0cUdoi21bTkRC3pLOLLR0Rg",
      "name": "Hotel Pearl Palace",
      "area": "Jaipur",
      "tier": "mid"
    },
    {
      "id": "r4",
      "placeId": "ChIJtUTIFnK0bTkRgoPie3ECx0c",
      "name": "Zostel Jaipur",
      "area": "Jaipur",
      "tier": "budget"
    }
  ],
  "rishikesh": [
    {
      "id": "r1",
      "placeId": "ChIJP9jK00QWCTkRr5PTVceGJJ8",
      "name": "Aloha on the Ganges",
      "area": "Tapovan",
      "tier": "upscale"
    },
    {
      "id": "r2",
      "placeId": "ChIJiwNZZGE9CTkR3g8JH15aeCg",
      "name": "Ananda in the Himalayas",
      "area": "Narendra Nagar",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJ7cc4olsWCTkRfgLgTvCjCxw",
      "name": "Divine Resort Rishikesh",
      "area": "Laxman Jhula",
      "tier": "mid"
    },
    {
      "id": "r4",
      "placeId": "ChIJBxDFKU0XCTkRTpch52Ka1u0",
      "name": "Zostel Rishikesh",
      "area": "Tapovan",
      "tier": "budget"
    }
  ],
  "udaipur": [
    {
      "id": "r1",
      "placeId": "ChIJiwt_-OzvZzkRQ3QXDjqVCCc",
      "name": "Taj Lake Palace",
      "area": "Lake Pichola",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJd3q9h2blZzkRbzN5sbOOdL4",
      "name": "Jagat Niwas Palace",
      "area": "Old City",
      "tier": "mid"
    },
    {
      "id": "r3",
      "placeId": "ChIJE2XmLWXPbDkRdU4PaYekX3k",
      "name": "Hotel Udai Kothi",
      "area": "Hanuman Ghat",
      "tier": "upscale"
    },
    {
      "id": "r4",
      "placeId": "ChIJ15dos2flZzkRQRRVdri_Fog",
      "name": "Zostel Udaipur",
      "area": "Old City",
      "tier": "budget"
    }
  ],
  "varanasi": [
    {
      "id": "r1",
      "placeId": "ChIJO2DgKeIxjjkRMas-rq3eh1A",
      "name": "BrijRama Palace",
      "area": "Darbhanga Ghat",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJqRSMitstjjkR1m_3QHTaQPA",
      "name": "Taj Ganges",
      "area": "Nadesar",
      "tier": "upscale"
    },
    {
      "id": "r3",
      "placeId": "ChIJmcQ_C-sxjjkRLIagLJxBAmM",
      "name": "Hotel Ganges View",
      "area": "Assi Ghat",
      "tier": "mid"
    },
    {
      "id": "r4",
      "placeId": "ChIJ27ugzwMujjkRtSyDTZekWBU",
      "name": "Zostel Varanasi",
      "area": "Varanasi",
      "tier": "budget"
    }
  ],
  "ladakh": [
    {
      "id": "r1",
      "placeId": "ChIJuZv8wUPr_TgRcG-QPH6GPYY",
      "name": "The Grand Dragon Ladakh",
      "area": "Leh",
      "tier": "upscale"
    },
    {
      "id": "r2",
      "placeId": "ChIJnVxUOEbr_TgRv0jh2OREoas",
      "name": "The Zen Ladakh",
      "area": "Leh",
      "tier": "upscale"
    },
    {
      "id": "r3",
      "placeId": "ChIJ5UaS9IXr_TgRgfpo10CMV5Q",
      "name": "Zostel Leh",
      "area": "Leh",
      "tier": "budget"
    }
  ],
  "coorg": [
    {
      "id": "r1",
      "placeId": "ChIJpSE-xbuvpTsR13J6LCWMiAU",
      "name": "Evolve Back Coorg",
      "area": "Siddapur",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJtQjFRnUApTsR4CyeHBIrAEU",
      "name": "Taj Madikeri Resort & Spa",
      "area": "Madikeri",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJLRr5P5irpTsRdNWOml8dTqc",
      "name": "Coorg Wilderness Resort",
      "area": "Madikeri",
      "tier": "upscale"
    },
    {
      "id": "r4",
      "placeId": "ChIJIW1P-CqrpTsR8xEHT-KtSgE",
      "name": "Zostel Coorg",
      "area": "Madikeri",
      "tier": "budget"
    }
  ],
  "pondicherry": [
    {
      "id": "r1",
      "placeId": "ChIJn_D3wCtiUzoRA7xnDPbPp34",
      "name": "Palais de Mahe",
      "area": "White Town",
      "tier": "upscale"
    },
    {
      "id": "r2",
      "placeId": "ChIJVVVVFStiUzoRERj4wEKOSdY",
      "name": "Le Dupleix",
      "area": "White Town",
      "tier": "upscale"
    },
    {
      "id": "r3",
      "placeId": "ChIJufBCdSNlUzoR1sEfKFgRqnI",
      "name": "Zostel Pondicherry",
      "area": "Puducherry",
      "tier": "budget"
    }
  ],
  "meghalaya": [
    {
      "id": "r1",
      "placeId": "ChIJxYsYEcSBWjcRbJaMS4QlaB0",
      "name": "Ri Kynjai Serenity by the Lake",
      "area": "Umiam",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJ____j8B-UDcRamhyo7RheX8",
      "name": "Hotel Polo Towers Shillong",
      "area": "Shillong",
      "tier": "mid"
    },
    {
      "id": "r3",
      "placeId": "ChIJuaSA9QB_UDcRQzf0nMBw37I",
      "name": "Zostel Shillong",
      "area": "Shillong",
      "tier": "budget"
    }
  ],
  "bali": [
    {
      "id": "r1",
      "placeId": "ChIJzdUYSsUi0i0R73icGTwBtn8",
      "name": "Four Seasons Resort Bali at Sayan",
      "area": "Ubud",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJCRXoOHY40i0RP5b3E30CF7Y",
      "name": "COMO Uma Canggu",
      "area": "Canggu",
      "tier": "upscale"
    },
    {
      "id": "r3",
      "placeId": "ChIJweE3dN1a0i0RpjAjIkXxCLY",
      "name": "Alila Villas Uluwatu",
      "area": "Uluwatu",
      "tier": "luxury"
    },
    {
      "id": "r4",
      "placeId": "ChIJP7mL_wxH0i0R7pAAg_h9Zqo",
      "name": "W Bali Seminyak",
      "area": "Seminyak",
      "tier": "luxury"
    }
  ],
  "dubai": [
    {
      "id": "r1",
      "placeId": "ChIJeckJNj4VXz4RxUqAikFalAU",
      "name": "Atlantis The Palm",
      "area": "Palm Jumeirah",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJ7w0gwihoXz4R4F5KVQWLoH0",
      "name": "Address Downtown",
      "area": "Downtown",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJWxJ9WThDXz4REOnTqhK3Ido",
      "name": "XVA Art Hotel",
      "area": "Al Fahidi",
      "tier": "mid"
    },
    {
      "id": "r4",
      "placeId": "ChIJ4bjdQYNCXz4RUN7vxDANHsU",
      "name": "Rove Downtown",
      "area": "Downtown",
      "tier": "mid"
    }
  ],
  "singapore": [
    {
      "id": "r1",
      "placeId": "ChIJA5LATO4Z2jER111V-v6abAI",
      "name": "Marina Bay Sands",
      "area": "Marina Bay",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJwUTKu6UZ2jERwt5ctkU4f2Q",
      "name": "Raffles Hotel Singapore",
      "area": "City Hall",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJv3oMC7EZ2jER2kSvNGCPTiQ",
      "name": "The Pod Boutique Capsule Hotel",
      "area": "Bugis",
      "tier": "budget"
    }
  ],
  "srilanka": [
    {
      "id": "r1",
      "placeId": "ChIJ05FiLL5Z4joRjHO4Z-Ea1uk",
      "name": "Cinnamon Grand Colombo",
      "area": "Colombo",
      "tier": "upscale"
    },
    {
      "id": "r2",
      "placeId": "ChIJmyNMRrtz4ToR1N8_DiW-ckU",
      "name": "Amangalla",
      "area": "Galle Fort",
      "tier": "luxury"
    },
    {
      "id": "r3",
      "placeId": "ChIJ4YZ0g89l5DoRJto8xzn4R5c",
      "name": "98 Acres Resort Ella",
      "area": "Ella",
      "tier": "upscale"
    }
  ],
  "nepal": [
    {
      "id": "r1",
      "placeId": "ChIJl5e0Yp0Z6zkRDxN8Z67TOCE",
      "name": "Dwarika's Hotel",
      "area": "Kathmandu",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJWXEmlfwY6zkRaJfLq63DP9M",
      "name": "Kathmandu Guest House",
      "area": "Thamel",
      "tier": "mid"
    },
    {
      "id": "r3",
      "placeId": "ChIJDz4SPACVlTkRtaf4XEfHgqc",
      "name": "Temple Tree Resort Pokhara",
      "area": "Pokhara",
      "tier": "upscale"
    }
  ],
  "japan": [
    {
      "id": "r1",
      "placeId": "ChIJJ7La1yzzGGARln2OypSj2Cw",
      "name": "Park Hyatt Tokyo",
      "area": "Shinjuku",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJF-U1JdiMGGARaay7KIrrtZ0",
      "name": "Hotel Gracery Shinjuku",
      "area": "Shinjuku",
      "tier": "mid"
    },
    {
      "id": "r3",
      "placeId": "ChIJnRTQvJEIAWAR2jsf9qondlg",
      "name": "Piece Hostel Sanjo",
      "area": "Kyoto",
      "tier": "budget"
    },
    {
      "id": "r4",
      "placeId": "ChIJE0AOM40IAWARZLJVJOYzw60",
      "name": "The Ritz-Carlton Kyoto",
      "area": "Kyoto",
      "tier": "luxury"
    }
  ],
  "istanbul": [
    {
      "id": "r1",
      "placeId": "ChIJS2R8TuC5yhQRw3LxYafNe3I",
      "name": "Pera Palace Hotel",
      "area": "Beyoğlu",
      "tier": "upscale"
    },
    {
      "id": "r2",
      "placeId": "ChIJtSVIGpe5yhQRWUv2ZprDFAk",
      "name": "Sultanhan Hotel",
      "area": "Sultanahmet",
      "tier": "mid"
    },
    {
      "id": "r3",
      "placeId": "ChIJTYyMRb65yhQRVlpNdz3nXT8",
      "name": "Cheers Hostel Istanbul",
      "area": "Sultanahmet",
      "tier": "budget"
    }
  ],
  "switzerland": [
    {
      "id": "r1",
      "placeId": "ChIJjwi_1Zukj0cRsEg812G5gUk",
      "name": "Victoria-Jungfrau Grand Hotel & Spa",
      "area": "Interlaken",
      "tier": "luxury"
    },
    {
      "id": "r2",
      "placeId": "ChIJi0-RVJ6kj0cReG7AiFKy6AI",
      "name": "Hotel Interlaken",
      "area": "Interlaken",
      "tier": "upscale"
    },
    {
      "id": "r3",
      "placeId": "ChIJc8rRqoKkj0cRTDMZYOwgtQk",
      "name": "Balmers Hostel",
      "area": "Interlaken",
      "tier": "budget"
    },
    {
      "id": "r4",
      "placeId": "ChIJM9INXpn7j0cRoFBqV7M9-m4",
      "name": "Hotel Schweizerhof Luzern",
      "area": "Lucerne",
      "tier": "luxury"
    }
  ]
};
