export type Listing = {
  id: number;
  title: string;
  area: string;
  type: "Shortlet" | "Apartment" | "Villa" | "Car" | "Cruise";
  market?: "shortlet" | "long-let" | "sale";
  price: number;
  rating: number;
  reviews: number;
  beds: number;
  baths: number;
  guests: number;
  image: string;
  tag?: string;
  verified?: boolean;
};

export const listings: Listing[] = [
  { id: 1, title: "Serene 2-bedroom in the heart of Lekki", area: "Lekki Phase 1", type: "Shortlet", price: 145000, rating: 4.92, reviews: 38, beds: 2, baths: 2, guests: 4, image: "photo-1600607687939-ce8a6c25118c", tag: "Guest favourite", verified: true },
  { id: 2, title: "Island-view luxury apartment", area: "Victoria Island", type: "Apartment", price: 210000, rating: 4.88, reviews: 24, beds: 2, baths: 2, guests: 4, image: "photo-1600210492486-724fe5c67fb0", tag: "Rare find", verified: true },
  { id: 3, title: "Private pool villa with a garden", area: "Ikoyi", type: "Villa", price: 380000, rating: 4.96, reviews: 17, beds: 4, baths: 4, guests: 8, image: "photo-1613490493576-7fde63acd811", tag: "Premium", verified: true },
  { id: 4, title: "Warm, modern studio for two", area: "Oniru", type: "Shortlet", price: 85000, rating: 4.81, reviews: 52, beds: 1, baths: 1, guests: 2, image: "photo-1522708323590-d24dbb6b0267", verified: true },
  { id: 5, title: "Contemporary duplex with rooftop lounge", area: "Ajah", type: "Apartment", price: 175000, rating: 4.9, reviews: 19, beds: 3, baths: 3, guests: 6, image: "photo-1600566753086-00f18fb6b3ea", tag: "New", verified: true },
  { id: 6, title: "Bright family apartment near the beach", area: "Elegushi, Lekki", type: "Shortlet", price: 125000, rating: 4.78, reviews: 31, beds: 2, baths: 2, guests: 5, image: "photo-1600047509807-ba8f99d2cdde" },
  { id: 7, title: "Executive 3-bedroom serviced residence", area: "Eko Atlantic", type: "Apartment", price: 320000, rating: 4.94, reviews: 13, beds: 3, baths: 3, guests: 6, image: "photo-1600607687920-4e2a09cf159d", tag: "Guest favourite", verified: true },
  { id: 8, title: "Quiet city escape with workspace", area: "Ikeja GRA", type: "Shortlet", price: 110000, rating: 4.76, reviews: 27, beds: 2, baths: 2, guests: 4, image: "photo-1600566753190-17f0baa2a6c3" },
  { id: 9, title: "Sleek black executive SUV", area: "Victoria Island", type: "Car", price: 95000, rating: 4.89, reviews: 14, beds: 0, baths: 0, guests: 5, image: "photo-1519641471654-76ce0107ad1b", tag: "With chauffeur" },
  { id: 10, title: "Private sunset cruise on the lagoon", area: "Lekki-Ikoyi Jetty", type: "Cruise", price: 450000, rating: 4.97, reviews: 9, beds: 0, baths: 0, guests: 10, image: "photo-1567899378494-47b22a2ae96a", tag: "Private charter" },
  { id: 11, title: "Minimalist 1-bedroom city apartment", area: "Yaba", type: "Apartment", price: 70000, rating: 4.72, reviews: 41, beds: 1, baths: 1, guests: 2, image: "photo-1600607687644-c7171b42498f" },
  { id: 12, title: "Spacious 3-bedroom family home", area: "Maryland", type: "Shortlet", price: 135000, rating: 4.85, reviews: 22, beds: 3, baths: 2, guests: 6, image: "photo-1600210491369-e753d80a41f3" },
  {"id":13,"title":"Airy two-bedroom with balcony","area":"Chevron Drive, Lekki","type":"Apartment","price":155000,"rating":0,"reviews":0,"beds":2,"baths":2,"guests":4,"image":"photo-1600607687939-ce8a6c25118c"},
  {"id":14,"title":"Calm one-bedroom serviced apartment","area":"Osapa London","type":"Shortlet","price":95000,"rating":0,"reviews":0,"beds":1,"baths":1,"guests":2,"image":"photo-1522708323590-d24dbb6b0267"},
  {"id":15,"title":"Family home with private garden","area":"Ikota, Lekki","type":"Villa","price":240000,"rating":0,"reviews":0,"beds":4,"baths":3,"guests":7,"image":"photo-1600047509807-ba8f99d2cdde"},
  {"id":16,"title":"Executive city apartment","area":"Banana Island, Ikoyi","type":"Apartment","price":420000,"rating":0,"reviews":0,"beds":3,"baths":3,"guests":6,"image":"photo-1600210492486-724fe5c67fb0"},
  {"id":17,"title":"Compact studio near business district","area":"Victoria Island","type":"Shortlet","price":90000,"rating":0,"reviews":0,"beds":1,"baths":1,"guests":2,"image":"photo-1600607687644-c7171b42498f"},
  {"id":18,"title":"Modern family apartment","area":"Chevron, Lekki","type":"Apartment","price":180000,"rating":0,"reviews":0,"beds":3,"baths":3,"guests":6,"image":"photo-1600566753086-00f18fb6b3ea"},
  {"id":19,"title":"Quiet two-bedroom retreat","area":"Ogudu GRA","type":"Shortlet","price":115000,"rating":0,"reviews":0,"beds":2,"baths":2,"guests":4,"image":"photo-1600566753190-17f0baa2a6c3"},
  {"id":20,"title":"Serviced apartment near the airport","area":"Ikeja","type":"Apartment","price":105000,"rating":0,"reviews":0,"beds":2,"baths":2,"guests":4,"image":"photo-1600607687920-4e2a09cf159d"},
  {"id":21,"title":"Penthouse with city views","area":"Eko Atlantic","type":"Villa","price":550000,"rating":0,"reviews":0,"beds":4,"baths":4,"guests":8,"image":"photo-1613490493576-7fde63acd811"},
  {"id":22,"title":"Bright one-bedroom apartment","area":"Yaba","type":"Shortlet","price":65000,"rating":0,"reviews":0,"beds":1,"baths":1,"guests":2,"image":"photo-1600210491369-e753d80a41f3"},
  {"id":23,"title":"Contemporary duplex for a family","area":"Sangotedo","type":"Apartment","price":150000,"rating":0,"reviews":0,"beds":3,"baths":3,"guests":6,"image":"photo-1600566753086-00f18fb6b3ea"},
  {"id":24,"title":"Private residence close to the waterfront","area":"Oniru","type":"Villa","price":310000,"rating":0,"reviews":0,"beds":4,"baths":4,"guests":8,"image":"photo-1600607687939-ce8a6c25118c"},
  {"id":25,"title":"Simple comfortable shortlet","area":"Surulere","type":"Shortlet","price":60000,"rating":0,"reviews":0,"beds":1,"baths":1,"guests":2,"image":"photo-1522708323590-d24dbb6b0267"},
  {"id":26,"title":"Three-bedroom serviced apartment","area":"Maryland","type":"Apartment","price":160000,"rating":0,"reviews":0,"beds":3,"baths":2,"guests":6,"image":"photo-1600210492486-724fe5c67fb0"},
  {"id":27,"title":"Luxury stay with rooftop terrace","area":"Lekki Phase 1","type":"Villa","price":360000,"rating":0,"reviews":0,"beds":4,"baths":4,"guests":8,"image":"photo-1613490493576-7fde63acd811"},
  {"id":28,"title":"Furnished two-bedroom home","area":"Gbagada","type":"Shortlet","price":100000,"rating":0,"reviews":0,"beds":2,"baths":2,"guests":4,"image":"photo-1600047509807-ba8f99d2cdde"},
  {"id":29,"title":"Executive SUV with driver","area":"Ikoyi","type":"Car","price":120000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":5,"image":"photo-1519641471654-76ce0107ad1b"},
  {"id":30,"title":"Premium sedan, self-drive","area":"Victoria Island","type":"Car","price":80000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":4,"image":"photo-1492144534655-ae79c964c9d7"},
  {"id":31,"title":"Luxury van for group transfers","area":"Lekki","type":"Car","price":150000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":8,"image":"photo-1511919884226-fd3cad34687c"},
  {"id":32,"title":"Comfortable city crossover","area":"Ikeja","type":"Car","price":70000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":5,"image":"photo-1503376780353-7e6692767b70"},
  {"id":33,"title":"Private lagoon boat charter","area":"Ikoyi Waterfront","type":"Cruise","price":500000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":12,"image":"photo-1567899378494-47b22a2ae96a"},
  {"id":34,"title":"Sunset cruise for small groups","area":"Lekki-Ikoyi Jetty","type":"Cruise","price":280000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":8,"image":"photo-1544551763-46a013bb70d5"},
  {"id":35,"title":"Celebration boat experience","area":"Victoria Island Marina","type":"Cruise","price":650000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":15,"image":"photo-1605281317010-fe5ffe798166"},
  {"id":36,"title":"Family boat outing","area":"Lekki","type":"Cruise","price":350000,"rating":0,"reviews":0,"beds":0,"baths":0,"guests":10,"image":"photo-1500375592092-40eb2168fd21"},
  {"id":37,"title":"Two-bedroom apartment for long let","area":"Ikate, Lekki","type":"Apartment","market":"long-let","price":4200000,"rating":0,"reviews":0,"beds":2,"baths":2,"guests":4,"image":"photo-1600607687920-4e2a09cf159d"},
  {"id":38,"title":"Three-bedroom family home for sale","area":"Ajah","type":"Villa","market":"sale","price":95000000,"rating":0,"reviews":0,"beds":3,"baths":3,"guests":6,"image":"photo-1600047509807-ba8f99d2cdde"},
  {"id":39,"title":"Four-bedroom detached home","area":"Lekki County","type":"Villa","market":"sale","price":185000000,"rating":0,"reviews":0,"beds":4,"baths":4,"guests":8,"image":"photo-1613490493576-7fde63acd811"},
  {"id":40,"title":"Serviced one-bedroom long let","area":"Oniru","type":"Apartment","market":"long-let","price":5500000,"rating":0,"reviews":0,"beds":1,"baths":1,"guests":2,"image":"photo-1522708323590-d24dbb6b0267"}
];