import Link from "next/link";
import type { Listing } from "@/lib/types";
import { listingSlug } from "@/lib/slug";
import WishlistButton from "@/components/WishlistButton";
const fmt = (n: number) => "₦" + n.toLocaleString("en-NG");
export default function ListingCard({ l }: { l: Listing }) {
  return (
    <article className="group overflow-hidden border border-dune bg-white transition-shadow duration-300 hover:shadow-soft">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-sand text-xs uppercase tracking-widest text-lagoon">
        {l.images[0] ? <img src={l.images[0]} alt={l.title} className="h-full w-full object-cover" /> : "Photography to come"}
        <WishlistButton listingId={l.id} title={l.title} />
      </div>
      <div className="space-y-2 p-5">
        <p className="text-xs uppercase tracking-widest text-sunset-deep">{l.type} · {l.location}</p>
        <h3 className="text-xl">{l.title}</h3>
        <p className="text-sm text-slate">Up to {l.capacity} guests{l.bedrooms ? ` · ${l.bedrooms} bedrooms` : ""}</p>
        <p className="text-sm">{fmt(l.price)} <span className="text-slate">/ {l.unit}</span></p>
        {l.status === "demo" && <p className="text-xs text-slate">Demonstration listing. Sample price, not an offer.</p>}
        <Link href={`/${l.category === "mobility" ? "cars" : l.category === "cruises" ? "yachts" : l.category}/${listingSlug(l.title)}`} className="btn btn-gold mt-2 w-full">View & enquire</Link>
      </div>
    </article>
  );
}
