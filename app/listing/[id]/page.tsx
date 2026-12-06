import type {Metadata} from "next";
import {notFound} from "next/navigation";
import EnquiryForm from "@/components/EnquiryForm";
import SavedListingButton from "@/components/SavedListingButton";
import CompareListingButton from "@/components/CompareListingButton";
import {getListings} from "@/lib/listings";
type Props={params:Promise<{id:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {id}=await params,l=(await getListings()).find(x=>x.id===id);
 return l?{title:l.title,description:l.description.slice(0,155)}:{title:"Listing not found"};
}
export default async function ListingPage({params}:Props){
 const {id}=await params,l=(await getListings()).find(x=>x.id===id);if(!l)notFound();
 return <main className="min-h-screen bg-ivory pb-24 pt-32"><div className="mx-auto max-w-6xl px-6">
  <p className="text-xs uppercase tracking-widest text-gold-dark">{l.type} · {l.location}</p>
  <div className="mt-2 flex flex-wrap items-start justify-between gap-4"><h1 className="max-w-3xl text-5xl">{l.title}</h1><div className="flex gap-2"><SavedListingButton listingId={l.id}/><CompareListingButton listingId={l.id}/></div></div>
  {l.status==="demo"&&<p className="mt-4 border border-gold/40 bg-gold/10 p-3 text-sm">Demonstration listing. Sample price and details are not a verified offer.</p>}
  <div className="mt-8 grid gap-3 sm:grid-cols-2">{l.images.length?l.images.slice(0,4).map((src,i)=><div key={src} className={"overflow-hidden bg-emerald-deep "+(i===0?"aspect-[16/9] sm:col-span-2":"aspect-[4/3]")}><img src={src} alt={l.title+" photograph "+(i+1)} className="h-full w-full object-cover"/></div>):<div className="flex aspect-[16/7] items-center justify-center bg-emerald-deep text-xs uppercase tracking-widest text-gold sm:col-span-2">Photography to come</div>}</div>
  <div className="mt-10 grid gap-10 md:grid-cols-3"><div className="md:col-span-2"><p className="leading-8 text-charcoal/75">{l.description}</p><h2 className="mt-8 text-2xl">Features</h2><ul className="mt-3 list-disc pl-5 text-sm leading-7">{l.features.map(f=><li key={f}>{f}</li>)}</ul></div><aside className="h-fit border border-charcoal/10 bg-white p-5 text-sm"><p className="text-lg">From ₦{l.price.toLocaleString("en-NG")} / {l.unit}</p><p className="mt-3">Capacity: {l.capacity}</p>{l.bedrooms!==null&&l.bedrooms!==undefined&&<p>Bedrooms: {l.bedrooms}</p>}<p className="mt-3 text-charcoal/60">Availability and final pricing are confirmed before a reservation is accepted.</p></aside></div>
  <h2 className="mb-3 mt-14 text-3xl">Enquire about this listing</h2><p className="mb-6 max-w-2xl text-sm leading-7 text-charcoal/65">Send your dates and requirements to the concierge team. This form is an enquiry only; it does not reserve the listing or confirm availability.</p><EnquiryForm service={l.title} listingId={l.id} booking/>
 </div></main>;
}
