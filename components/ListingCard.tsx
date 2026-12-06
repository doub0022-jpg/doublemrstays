import Link from "next/link";
import type { Listing } from "@/lib/types";
import { listingSlug } from "@/lib/slug";
const fmt = (n: number) => "₦" + n.toLocaleString("en-NG");
export default function ListingCard({ l }: { l: Listing }) {
  return (
    <article className="group border border-charcoal/10 bg-white transition-shadow duration-300 hover:shadow-lg">
      <div className="flex aspect-[4/3] items-center justify-center bg-emerald-deep text-xs uppercase tracking-widest text-gold">
        {l.images[0] ? <img src={l.images[0]} alt={l.title} className="h-full w-full object-cover" /> : "Photography to come"}
      </div>
      <div className="space-y-2 p-5">
        <p className="text-xs uppercase tracking-widest text-gold-dark">{l.type} · {l.location}</p>
        <h3 className="text-xl">{l.title}</h3>
        <p className="text-sm text-charcoal/70">Up to {l.capacity} guests{l.bedrooms ? ` · ${l.bedrooms} bedrooms` : ""}</p>
        <p className="text-sm">{fmt(l.price)} <span className="text-charcoal/60">/ {l.unit}</span></p>
        {l.status === "demo" && <p className="text-xs text-charcoal/60">Demonstration listing. Sample price, not an offer.</p>}
        <Link href={`/${l.category === "mobility" ? "cars" : l.category === "cruises" ? "yachts" : l.category}/${listingSlug(l.title)}`} className="btn-dark mt-2 w-full">View & enquire</Link>
      </div>
    </article>
  );
}
