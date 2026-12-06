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
const LOCATIONS = ["Victoria Island","Lekki","Ikoyi","Ikeja","Maitama","Wuse","Gwarinpa","Lagos","Abuja","Cape Town","Sea Point","Johannesburg","Sandton","Rosebank"];
const AMENITIES: Array<[string,RegExp]> = [
 ["24/7 power",/(?:24\s*\/\s*7|24\s*hour|constant)\s*(?:power|electricity)|generator/i],
 ["Starlink",/starlink/i],["Wi-Fi",/wi[\s-]?fi|wifi|wireless internet/i],
 ["Gated estate",/gated\s+(?:estate|community)/i],
 ["On-site security",/(?:on[\s-]?site|onsite|estate\s+)?security|security\s+guard/i],
 ["Chef",/private\s+chef|\bchef\b/i],["Pool",/\bpool\b|swimming/i],["Parking",/parking|car park/i]
];
function dateKey(date:Date):string{return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;}
function addDays(date:Date,days:number):Date{const copy=new Date(date);copy.setDate(copy.getDate()+days);return copy;}
function parsePrice(input:string):number|undefined{
 const patterns=[
  /(?:₦|\bN\s*|\bnaira\s*)(\d+(?:[,.]\d+)?)\s*([km])?/i,
  /\b(?:under|below|max(?:imum)?|budget|less\s+than)\s*(?:₦|N\s*|naira\s*)?(\d+(?:[,.]\d+)?)\s*([km])?/i,
  /\b(\d+(?:[,.]\d+)?)\s*([km])\s*(?:naira)?\b|\b(\d+(?:[,.]\d+)?)\s+naira\b/i
 ];
 for(const pattern of patterns){
  const match=input.match(pattern);if(!match)continue;
  const amount=Number((match[1]??match[3]).replace(/,/g,""));
  const suffix=(match[2]??"").toLowerCase();
  return Math.round(amount*(suffix==="k"?1000:suffix==="m"?1000000:1));
 }
 return undefined;
}
function levenshtein(a:string,b:string):number{const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let previous=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(a[i-1]===b[j-1]?0:1));previous=old;}}return row[b.length];}
function fuzzyLocation(input:string):string|undefined{
 const normalized=input.toLowerCase().replace(/[^a-z ]/g," ").replace(/\s+/g," ").trim();
 for(const place of LOCATIONS)if(normalized.includes(place.toLowerCase()))return place;
 const words=normalized.split(" ");
 for(const place of LOCATIONS){const parts=place.toLowerCase().split(" ");if(parts.length===1&&words.some(word=>word.length>=4&&levenshtein(word,parts[0])<=1))return place;}
 return undefined;
}
export function parseSearch(input:string,now:Date):ParsedSearch{
 const text=input.trim(),lower=text.toLowerCase(),result:ParsedSearch={amenities:[],raw:text};
 if(/\b(stay|stays|apartment|bedroom|bed|villa|penthouse|shortlet)\b/.test(lower))result.type="stays";
 else if(/\b(car|cars|vehicle|sedan|suv|chauffeur|rental|drive)\b/.test(lower))result.type="cars";
 else if(/\b(yacht|yachts|boat|cruise|lagoon)\b/.test(lower))result.type="yachts";
 else if(/\b(experience|experiences|chef|dining|tour|event)\b/.test(lower))result.type="experiences";
 const bed=lower.match(/\b(\d+)\s*[- ]?bed(?:room)?s?\b/);if(bed){result.bedrooms=Number(bed[1]);if(!result.type)result.type="stays";}
 const guests=lower.match(/\bfor\s+(\d+)(?:\s*(?:guests?|people|persons?|pax))?\b|\bwith\s+(\d+)\s*(?:guests?|people|persons?|pax)\b|\b(\d+)\s*guests?\b/);if(guests)result.guests=Number(guests[1]??guests[2]??guests[3]);
 const price=parsePrice(text);if(price!==undefined&&/(?:under|below|max(?:imum)?|budget|less\s+than|₦|\bN\s*\d|\bnaira\s*\d|\b\d+\s*[km]\s*(?:naira)?)/i.test(text))result.maxPrice=price;
 result.location=fuzzyLocation(text);for(const [label,pattern]of AMENITIES)if(pattern.test(text))result.amenities.push(label);
 const today=new Date(now);
 if(/\btonight\b/i.test(text)){result.startDate=dateKey(today);result.endDate=dateKey(addDays(today,1));}
 else if(/\bthis\s+weekend\b|\bweekend\b/i.test(text)){const days=(6-today.getDay()+7)%7;const saturday=addDays(today,days);result.startDate=dateKey(saturday);result.endDate=dateKey(addDays(saturday,2));}
 else if(/\bnext\s+friday\b/i.test(text)){const days=(5-today.getDay()+7)%7||7;const friday=addDays(today,days);result.startDate=dateKey(friday);result.endDate=dateKey(addDays(friday,1));}
 return result;
}
