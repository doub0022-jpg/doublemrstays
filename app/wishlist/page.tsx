import type { Metadata } from "next";
import WishlistClient from "@/components/WishlistClient";
import { getListings } from "@/lib/listings";
export const metadata:Metadata={robots:{index:false,follow:false},title:"Saved collection",description:"Your saved DOUBLEMRSTAYS listings."};
export default async function WishlistPage(){const listings=await getListings();return <main className="min-h-screen bg-ivory px-6 pb-24 pt-36"><div className="mx-auto max-w-7xl"><p className="eyebrow">YOUR SHORTLIST</p><h1 className="mt-4 text-5xl">Saved collection.</h1><p className="mb-10 mt-4 max-w-xl text-sm leading-7 text-charcoal/65">Keep the places and experiences you want to come back to. Your saved list is stored on this device.</p><WishlistClient listings={listings}/></div></main>;}
