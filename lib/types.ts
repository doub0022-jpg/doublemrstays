export type Category = "stays" | "mobility" | "cruises" | "experiences";
export interface Listing {
  id: string; category: Category; title: string; location: string; type: string;
  description: string; price: number; unit: string; capacity: number; bedrooms?: number;
  features: string[]; images: string[];\n  vibes?: string[]; instantBook?: boolean;
  // "demo" = sample content, never shown as a verified offer. Only admin-verified inventory is "available".
  status: "demo" | "available" | "unavailable";
}
export interface Query { category: Category; destination?: string; guests?: number; budget?: number; type?: string; bedrooms?: number; }
