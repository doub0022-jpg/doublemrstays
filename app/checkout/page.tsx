import CheckoutFlow from "@/components/CheckoutFlow";
import { db } from "@/lib/db";import {getPublicContactSettings} from "@/lib/site-settings";
export const metadata={title:"Secure checkout | DOUBLEMRSTAYS",robots:{index:false,follow:false}};
export default async function CheckoutPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const p=await searchParams;const id=typeof p.listingId==="string"?p.listingId:"";
 const listing=id?await db.listing.findFirst({where:{id,verified:true},select:{id:true,title:true,capacity:true,destination:{select:{name:true}}}}):null;
 if(!listing)return <main className="min-h-[65vh] bg-pearl px-6 pt-32"><div className="mx-auto max-w-2xl rounded-3xl border border-dune bg-white p-8"><h1 className="font-display text-4xl">This listing is not bookable.</h1><p className="mt-3 text-sm text-slate">Please choose an active, verified listing. Demo listings cannot accept payment.</p><a href="/stays" className="btn btn-gold mt-6 inline-flex">Explore stays</a></div></main>;
 const site=await getPublicContactSettings();return <main><CheckoutFlow listingId={listing.id} title={listing.title} location={listing.destination.name} capacity={listing.capacity}/>{site.cancellationPolicy&&<p className="mx-auto max-w-3xl px-5 pb-8 text-xs leading-6 text-slate">Cancellation policy: {site.cancellationPolicy}</p>}</main>;
}
