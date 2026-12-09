export type Listing = {
  id: number;
  title: string;
  area: string;
  type: "Shortlet" | "Apartment" | "Villa" | "Car" | "Cruise";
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
  { id: 12, title: "Spacious 3-bedroom family home", area: "Maryland", type: "Shortlet", price: 135000, rating: 4.85, reviews: 22, beds: 3, baths: 2, guests: 6, image: "photo-1600210491369-e753d80a41f3" }
];