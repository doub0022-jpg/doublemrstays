import { notFound } from "next/navigation";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import SearchPanel from "@/components/SearchPanel";
import { getListings } from "@/lib/listings";
import { search } from "@/lib/search";
import type { Category } from "@/lib/types";
const CATS = ["stays", "cars", "yachts", "experiences", "mobility", "cruises"];
export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { category } = await params; const sp = await searchParams;
  if (!CATS.includes(category)) notFound();
  const num = (v?: string) => (v ? Number(v) : undefined);
  const { matches, alternatives } = search(await getListings(), { category: category as Category, destination: sp.destination, guests: num(sp.guests), budget: num(sp.budget), type: sp.type });
  return (
    <main className="bg-ivory pb-24 pt-32">
      <div className="bg-emerald-deep pb-16 pt-24 text-center text-ivory"><h1 className="text-5xl capitalize">{category === "mobility" ? "Cars" : category === "cruises" ? "Yachts" : category}</h1></div>
      <div className="-mt-8 px-6"><SearchPanel initial={category} values={sp} /></div>
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <p className="mb-6 text-sm text-charcoal/70">{process.env.DATABASE_URL ? "Verified listings." : "Showing demonstration content only. No listing here is a verified offer."}</p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{matches.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        {alternatives.length > 0 && (<><h2 className="mb-6 mt-16 text-2xl">Slightly above your budget</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{alternatives.map((l) => <ListingCard key={l.id} l={l} />)}</div></>)}
        {matches.length + alternatives.length === 0 && (
          <div className="border border-gold bg-white p-8 text-center"><h2 className="text-2xl">Nothing matches yet</h2>
            <p className="mt-2 text-charcoal/70">Our concierge can source options that are not listed.</p>
            <Link href="/concierge" className="btn-dark mt-4">Ask the concierge</Link></div>)}
      </div>
    </main>
  );
}
