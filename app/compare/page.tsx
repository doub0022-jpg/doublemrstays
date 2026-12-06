import type { Metadata } from "next";
import CompareClient from "@/components/CompareClient";
import { getListings } from "@/lib/listings";
export const metadata:Metadata={robots:{index:false,follow:false},title:"Compare listings",description:"Compare selected DOUBLEMRSTAYS listings side by side."};
export default async function ComparePage(){const listings=await getListings();return <main className="min-h-screen bg-ivory px-6 pb-24 pt-36"><div className="mx-auto max-w-7xl"><p className="eyebrow">MAKE THE RIGHT CHOICE</p><h1 className="mt-4 text-5xl">Compare your shortlist.</h1><p className="mb-10 mt-4 max-w-xl text-sm leading-7 text-charcoal/65">Compare up to three listings by destination, type, price, capacity and features.</p><CompareClient listings={listings}/></div></main>;}
