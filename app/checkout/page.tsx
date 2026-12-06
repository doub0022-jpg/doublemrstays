import Link from "next/link";
export const metadata = { title: "Reservation enquiry | DOUBLEMRSTAYS", robots: { index: false, follow: false } };
export default async function CheckoutStub({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const listingId = typeof params.listingId === "string" ? params.listingId : "";
  return <main className="min-h-[70vh] bg-pearl px-5 pb-20 pt-32"><div className="mx-auto max-w-2xl rounded-3xl border border-dune bg-white p-7 sm:p-10"><p className="eyebrow">RESERVATION</p><h1 className="mt-3 text-4xl sm:text-5xl">One step closer.</h1><p className="mt-4 text-sm leading-7 text-slate">The secure checkout and payment flow will be connected in Phase 5. No payment will be taken here. For now, please contact the concierge to confirm availability and receive a booking quote.</p>{listingId && <p className="mt-5 rounded-xl bg-sand p-3 text-xs text-slate">Listing reference: {listingId}</p>}<div className="mt-7 flex flex-wrap gap-3"><a href="https://wa.me/2348023763551?text=Hello%20DOUBLEMRSTAYS%2C%20I%20would%20like%20to%20confirm%20a%20reservation." target="_blank" rel="noreferrer" className="btn btn-gold">Contact concierge</a><Link href="/stays" className="btn border border-dune text-lagoon">Continue exploring</Link></div></div></main>;
}
