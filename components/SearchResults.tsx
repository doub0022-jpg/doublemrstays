"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Listing } from "@/lib/types";
import { parseSearch } from "@/lib/search/parse";
import ListingCard from "@/components/ListingCard";

const AMENITIES=["24/7 power","Starlink","Wi-Fi","Gated estate","On-site security","Chef","Pool","Parking"];
const VIBES=["Quiet","Nightlife","Family","Business","Romantic","Beachfront"];
const categoryMap:Record<string,string>={stays:"stays",cars:"mobility",yachts:"cruises",experiences:"experiences"};
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
function distance(a:string,b:string):number{const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let previous=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(a[i-1]===b[j-1]?0:1));previous=old;}}return row[b.length];}
type Filters=Record<string,string|string[]|undefined>;
const asList=(v:string|string[]|undefined):string[]=>Array.isArray(v)?v:v?[v]:[];
export default function SearchResults({items,initialQuery="",category,resolvedLocation,initialFilters={}}:{items:Listing[];initialQuery?:string;category?:string;resolvedLocation?:string;initialFilters?:Filters}){
 const router=useRouter();const parsed=useMemo(()=>parseSearch(initialQuery,new Date()),[initialQuery]);
 const [query,setQuery]=useState(initialQuery||String(initialFilters.q??""));
 const [location,setLocation]=useState(resolvedLocation??String(initialFilters.location??parsed.location??""));
 const [price,setPrice]=useState(String(initialFilters.maxPrice??parsed.maxPrice??""));
 const [beds,setBeds]=useState(String(initialFilters.bedrooms??parsed.bedrooms??""));
 const [guests,setGuests]=useState(String(initialFilters.guests??parsed.guests??""));
 const [amenities,setAmenities]=useState<string[]>(asList(initialFilters.amenity).length?asList(initialFilters.amenity):parsed.amenities);
 const [vibes,setVibes]=useState<string[]>(asList(initialFilters.vibe));
 const [instant,setInstant]=useState(initialFilters.instantBook==="true");
 const [sort,setSort]=useState(String(initialFilters.sort??"recommended"));
 const [sheet,setSheet]=useState(false);
 const [activeCategory,setActiveCategory]=useState(category??String(initialFilters.category??parsed.type??""));
 const results=useMemo(()=>{
  const wanted=norm(location);
  const found=items.filter(l=>{
   if(activeCategory&&l.category!==categoryMap[activeCategory]&&l.category!==activeCategory)return false;
   if(wanted){const loc=norm(l.location);if(!loc.includes(wanted)&&!wanted.split(" ").some(w=>loc.split(" ").some(x=>x.startsWith(w)||distance(w,x)<=1)))return false;}
   if(price&&l.price>Number(price))return false;
   if(beds&&(l.bedrooms??0)<Number(beds))return false;
   if(guests&&l.capacity<Number(guests))return false;
   if(amenities.some(a=>!l.features.some(f=>norm(f)===norm(a))))return false;
   if(vibes.some(v=>!l.features.some(f=>norm(f).includes(norm(v)))))return false;
   if(instant&&!(l as Listing&{instantBook?:boolean}).instantBook)return false;
   return l.status!=="unavailable";
  });
  return [...found].sort((a,b)=>sort==="price-low"?a.price-b.price:sort==="price-high"?b.price-a.price:0);
 },[items,activeCategory,location,price,beds,guests,amenities,vibes,instant,sort]);
 function toggle(list:string[],set:(v:string[])=>void,value:string){set(list.includes(value)?list.filter(x=>x!==value):[...list,value]);}
 function clear(){setLocation("");setPrice("");setBeds("");setGuests("");setAmenities([]);setVibes([]);setInstant(false);setActiveCategory(category??"");}
 useEffect(()=>{
  const p=new URLSearchParams();if(query.trim())p.set("q",query.trim());if(location)p.set("location",location);if(price)p.set("maxPrice",price);if(beds)p.set("bedrooms",beds);if(guests)p.set("guests",guests);if(activeCategory)p.set("category",activeCategory);amenities.forEach(x=>p.append("amenity",x));vibes.forEach(x=>p.append("vibe",x));if(instant)p.set("instantBook","true");if(sort!=="recommended")p.set("sort",sort);
  const next=p.toString();const base=category?"/"+category:"/search";router.replace(next?base+"?"+next:base,{scroll:false});
 },[query,location,price,beds,guests,activeCategory,amenities,vibes,instant,sort,router]);
 const filters=<div className="space-y-5">
  <label className="block text-sm">Location<input className="field mt-1" value={location} onChange={e=>setLocation(e.target.value)} placeholder="Lekki, Lagos"/></label>
  <div className="grid grid-cols-2 gap-3"><label className="text-sm">Max price (₦)<input className="field mt-1" type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)} placeholder="300000"/></label><label className="text-sm">Bedrooms<input className="field mt-1" type="number" min="0" value={beds} onChange={e=>setBeds(e.target.value)} placeholder="Any"/></label><label className="text-sm">Guests<input className="field mt-1" type="number" min="1" value={guests} onChange={e=>setGuests(e.target.value)} placeholder="Any"/></label></div>
  <fieldset><legend className="mb-2 text-sm font-semibold">Amenities</legend><div className="flex flex-wrap gap-2">{AMENITIES.map(a=><button type="button" key={a} onClick={()=>toggle(amenities,setAmenities,a)} className={`rounded-full border px-3 py-2 text-xs ${amenities.includes(a)?"border-ink bg-ink text-pearl":"border-dune"}`}>{a}</button>)}</div></fieldset>
  <fieldset><legend className="mb-2 text-sm font-semibold">Vibe</legend><div className="flex flex-wrap gap-2">{VIBES.map(v=><button type="button" key={v} onClick={()=>toggle(vibes,setVibes,v)} className={`rounded-full border px-3 py-2 text-xs ${vibes.includes(v)?"border-ink bg-ink text-pearl":"border-dune"}`}>{v}</button>)}</div></fieldset>
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={instant} onChange={e=>setInstant(e.target.checked)}/> Instant book only</label>
  <button type="button" onClick={()=>setSheet(false)} className="btn-dark w-full">Apply filters</button><button type="button" onClick={clear} className="w-full py-2 text-sm underline">Clear filters</button>
 </div>;
 const chips:[string,string][]=[...(location?[["Location",location] as [string,string]]:[]),...(price?[["Max",`₦${Number(price).toLocaleString("en-NG")}`] as [string,string]]:[]),...(beds?[["Bedrooms",beds] as [string,string]]:[]),...(guests?[["Guests",guests] as [string,string]]:[]),...amenities.map(a=>["Amenity",a] as [string,string]),...vibes.map(v=>["Vibe",v] as [string,string]),...(instant?[["Booking","Instant book"] as [string,string]]:[])];
 return <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
  <div className="mb-6 flex flex-wrap items-center gap-3"><input aria-label="Natural language search" className="field min-w-[220px] flex-1" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try: 2-bed in Lekki with pool, 4 guests"/><button className="btn-dark" onClick={()=>{const p=parseSearch(query,new Date());setLocation(p.location??"");setPrice(p.maxPrice?.toString()??"");setBeds(p.bedrooms?.toString()??"");setGuests(p.guests?.toString()??"");setAmenities(p.amenities);setActiveCategory(category??p.type??"");}}>Search</button><button className="rounded-full border border-dune px-4 py-3 text-sm lg:hidden" onClick={()=>setSheet(true)}>Filters</button></div>
  <div className="mb-4 flex flex-wrap gap-2">{chips.map(([label,value],i)=><span key={label+value+i} className="inline-flex items-center gap-2 rounded-full border border-dune bg-white px-3 py-2 text-xs">{label}: {value}<button aria-label={`Remove ${label} ${value}`} onClick={()=>{if(label==="Location")setLocation("");else if(label==="Max")setPrice("");else if(label==="Bedrooms")setBeds("");else if(label==="Guests")setGuests("");else if(label==="Amenity")setAmenities(a=>a.filter(x=>x!==value));else if(label==="Vibe")setVibes(v=>v.filter(x=>x!==value));else setInstant(false);}}>×</button></span>)}</div>
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate">{results.length} results · Demo listings are not bookable offers</p><label className="text-sm">Sort <select className="ml-2 rounded-full border border-dune bg-transparent px-3 py-2" value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
  <div className="grid gap-8 lg:grid-cols-[260px_1fr]"><aside className="hidden rounded-2xl border border-dune p-5 lg:block">{filters}</aside><div>{results.length?<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{results.map(l=><ListingCard key={l.id} l={l}/>)}</div>:<div className="rounded-3xl border border-dune bg-white px-6 py-16 text-center"><h2 className="font-display text-3xl">Nothing quite matches yet.</h2><p className="mx-auto mt-3 max-w-lg text-sm text-slate">Try a nearby area or loosen a filter. Our concierge can also source options beyond the current demo collection.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><button className="btn-ghost" onClick={clear}>Clear filters</button><a className="btn-dark" href="/concierge">Let concierge find it</a></div><div className="mt-5 flex flex-wrap justify-center gap-2 text-xs">{["Lekki","Victoria Island","Ikoyi","Ikeja"].map(place=><button key={place} className="rounded-full border border-dune px-3 py-2" onClick={()=>setLocation(place)}>{place}</button>)}</div></div>}</div></div>
  {sheet&&<div className="fixed inset-0 z-[80] flex items-end bg-ink/40 lg:hidden" onClick={()=>setSheet(false)}><div role="dialog" aria-modal="true" aria-label="Search filters" className="max-h-[88svh] w-full overflow-y-auto rounded-t-3xl bg-pearl p-5 pb-8" onClick={e=>e.stopPropagation()}><div className="mb-6 flex items-center justify-between"><h2 className="font-display text-3xl">Filters</h2><button aria-label="Close filters" onClick={()=>setSheet(false)} className="text-2xl">×</button></div>{filters}</div></div>}
 </section>;
}
