import { notFound } from "next/navigation";
import EnquiryForm from "@/components/EnquiryForm";
import { getListings } from "@/lib/listings";
export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const l = (await getListings()).find((x) => x.id === id); if (!l) notFound();
  return (
    <main className="pb-24 pt-32"><div className="mx-auto max-w-5xl px-6">
      <p className="text-xs uppercase tracking-widest text-gold-dark">{l.type} · {l.location}</p>
      <h1 className="mt-2 text-5xl">{l.title}</h1>
      {l.status === "demo" && <p className="mt-3 bg-gold/20 p-3 text-sm">Demonstration listing. Sample price and details are not a verified offer.</p>}
      <div className="mt-8 flex aspect-[16/7] items-center justify-center bg-emerald-deep text-xs uppercase tracking-widest text-gold">Photo gallery to come</div>
      <div className="mt-10 grid gap-10 md:grid-cols-3">
        <div className="md:col-span-2"><p>{l.description}</p>
          <h2 className="mt-8 text-2xl">Features</h2><ul className="mt-3 list-disc pl-5 text-sm">{l.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
        <aside className="border border-charcoal/10 bg-white p-5 text-sm"><p>From ₦{l.price.toLocaleString("en-NG")} / {l.unit}</p><p>Capacity: {l.capacity}</p>{l.bedrooms && <p>Bedrooms: {l.bedrooms}</p>}<p className="mt-2 text-charcoal/60">Availability is verified before any booking is accepted.</p></aside>
      </div>
      <h2 className="mb-6 mt-14 text-3xl">Request this booking</h2>
      <EnquiryForm service={l.title} listingId={l.id} booking />
    </div></main>
  );
}
