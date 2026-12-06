import SearchPanel from "@/components/SearchPanel";
import SearchResults from "@/components/SearchResults";
import { getListings } from "@/lib/listings";
import { parseSearch } from "@/lib/search/parse";
import { resolveSimilarDestination } from "@/lib/search/location";
export default async function SearchPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const sp=await searchParams;
 const q=typeof sp.q==="string"?sp.q:"";
 const listings=await getListings();
 const parsed=parseSearch(q,new Date());
 const requestedLocation=parsed.location??(typeof sp.location==="string"?sp.location:undefined);\n const resolvedLocation=requestedLocation?await resolveSimilarDestination(requestedLocation):undefined;
 return <main className="min-h-screen bg-pearl pb-20 pt-28"><div className="bg-sand px-5 py-12 sm:px-8"><div className="mx-auto max-w-7xl"><p className="eyebrow">THE COLLECTION</p><h1 className="mt-3 font-display text-5xl">Find your next <em>experience.</em></h1><div className="mt-8"><SearchPanel initial={q}/></div></div></div><SearchResults items={listings} initialQuery={q} resolvedLocation={resolvedLocation} initialFilters={sp}/></main>;
}
