import { notFound } from "next/navigation";
import SearchPanel from "@/components/SearchPanel";
import SearchResults from "@/components/SearchResults";
import { getListings } from "@/lib/listings";
const CATS = ["stays", "cars", "yachts", "experiences", "mobility", "cruises"];
export default async function CategoryPage({params,searchParams}:{params:Promise<{category:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const {category}=await params;const sp=await searchParams;if(!CATS.includes(category))notFound();
 const title=category==="mobility"?"Cars":category==="cruises"?"Yachts":category;
 const q=typeof sp.q==="string"?sp.q:"";
 const listings=await getListings();
 return <main className="min-h-screen bg-pearl pb-20 pt-28"><div className="bg-sand px-5 py-12 sm:px-8"><div className="mx-auto max-w-7xl"><p className="eyebrow">THE COLLECTION</p><h1 className="mt-3 font-display text-5xl capitalize">{title}</h1><div className="mt-8"><SearchPanel initial={q} basePath={`/${category}`}/></div></div></div><SearchResults items={listings} initialQuery={q} category={category} initialFilters={sp}/></main>;
}
