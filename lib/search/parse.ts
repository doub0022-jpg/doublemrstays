export type ListingType = "stays" | "cars" | "yachts" | "experiences";
export interface ParsedSearch {
  type?: ListingType;
  location?: string;
  bedrooms?: number;
  guests?: number;
  maxPrice?: number;
  amenities: string[];
  startDate?: string;
  endDate?: string;
  raw: string;
}

const LOCATIONS = [
  "Victoria Island", "Lekki", "Ikoyi", "Ikeja", "Maitama", "Wuse",
  "Gwarinpa", "Lagos", "Abuja", "Cape Town", "Sea Point", "Johannesburg",
  "Sandton", "Rosebank",
];
const AMENITIES = [
  ["24/7 power", /(?:24\s*\/\s*7|24\s*hour|constant)\s*(?:power|electricity)|generator/i],
  ["Starlink", /starlink/i],
  ["Wi-Fi", /wi[\s-]?fi|wifi/i],
  ["Gated estate", /gated\s+(?:estate|community)/i],
  ["On-site security", /(?:on[\s-]?site|onsite|estate)\s+security|security/i],
  ["Chef", /private\s+chef|chef/i],
  ["Pool", /pool|swimming/i],
  ["Parking", /parking|car park/i],
];

function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}
function parsePrice(input: string): number | undefined {
  const match = input.match(/(?:₦|\bN\s*)(\d+(?:[,.]\d+)?)\s*(k|m)?|\b(\d+(?:[,.]\d+)?)\s*(k|m)\s*(?:naira)?|\b(?:under|below|max(?:imum)?|budget|less than)\s*(\d+(?:[,.]\d+)?)/i);
  if (!match) return undefined;
  const amount = Number((match[1] ?? match[3] ?? match[5]).replace(/,/g, ""));
  const suffix = (match[2] ?? match[4] ?? "").toLowerCase();
  return Math.round(amount * (suffix === "k" ? 1_000 : suffix === "m" ? 1_000_000 : 1));
}
function fuzzyLocation(input: string): string | undefined {
  const normalized = input.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  for (const place of LOCATIONS) {
    const p = place.toLowerCase();
    if (normalized.includes(p)) return place;
  }
  // Small deterministic edit-distance fallback for common one-token typos.
  const words = normalized.split(" ");
  for (const place of LOCATIONS) {
    const candidates = place.toLowerCase().split(" ");
    if (candidates.length !== 1) continue;
    if (words.some((word) => word.length >= 4 && levenshtein(word, candidates[0]) <= 1)) return place;
  }
  return undefined;
}
function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = old;
    }
  }
  return row[b.length];
}

export function parseSearch(input: string, now: Date): ParsedSearch {
  const text = input.trim();
  const lower = text.toLowerCase();
  const result: ParsedSearch = { amenities: [], raw: text };

  if (/\b(stay|stays|apartment|bedroom|bed|villa|penthouse|shortlet)\b/.test(lower)) result.type = "stays";
  else if (/\b(car|cars|vehicle|sedan|suv|chauffeur|rental)\b/.test(lower)) result.type = "cars";
  else if (/\b(yacht|yachts|boat|cruise|lagoon)\b/.test(lower)) result.type = "yachts";
  else if (/\b(experience|experiences|chef|dining|tour|event)\b/.test(lower)) result.type = "experiences";

  const bed = lower.match(/(\d+)\s*[- ]?bed(?:room)?s?\b/);
  if (bed) result.bedrooms = Number(bed[1]);
  const guests = lower.match(/(?:for|with)\s+(\d+)\s*(?:guests?|people|persons?)\b|\b(\d+)\s*guests?\b/);
  if (guests) result.guests = Number(guests[1] ?? guests[2]);

  const price = parsePrice(text);
  if (price !== undefined && /under|below|max(?:imum)?|budget|less than|₦|\bN\s*\d|\b\d+\s*[km]\s*(?:naira)?/i.test(text)) result.maxPrice = price;

  result.location = fuzzyLocation(text);
  for (const [label, pattern] of AMENITIES) if (pattern.test(text)) result.amenities.push(label);

  const today = new Date(now);
  if (/\btonight\b/i.test(text)) {
    result.startDate = dateKey(today);
    result.endDate = dateKey(addDays(today, 1));
  } else if (/\bthis\s+weekend\b/i.test(text)) {
    const day = today.getDay();
    const toSaturday = (6 - day + 7) % 7 || 7;
    const saturday = addDays(today, toSaturday);
    result.startDate = dateKey(saturday);
    result.endDate = dateKey(addDays(saturday, 2));
  } else {
    const nextFriday = /\bnext\s+friday\b/i.test(text);
    if (nextFriday) {
      const toFriday = (5 - today.getDay() + 7) % 7 || 7;
      const friday = addDays(today, toFriday);
      result.startDate = dateKey(friday);
      result.endDate = dateKey(addDays(friday, 1));
    }
  }
  return result;
}
