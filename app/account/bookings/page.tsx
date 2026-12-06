import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AccountBookingsPage() {
  const customer = await getCustomer();
  if (!customer) return null;
  const bookings = await db.booking.findMany({ where: { customerId: customer.id }, include: { listing: { include: { destination: true } } }, orderBy: { createdAt: "desc" } });
  return <section><h1 className="font-display text-4xl">Your bookings</h1><p className="mt-2 text-sm text-slate">Every request and confirmed reservation, together.</p>
    {bookings.length ? <div className="mt-7 grid gap-3">{bookings.map((booking) => <article key={booking.id} className="rounded-2xl border border-dune bg-white p-5 sm:flex sm:items-center sm:justify-between"><div><p className="text-xs uppercase tracking-wider text-slate">{booking.reference}</p><h2 className="mt-1 text-lg">{booking.listing.title}</h2><p className="mt-1 text-xs text-slate">{booking.listing.destination.name} · {booking.start.toLocaleDateString()} – {booking.end.toLocaleDateString()}</p></div><span className="mt-3 inline-flex rounded-full bg-sand px-3 py-1.5 text-xs font-semibold uppercase text-lagoon sm:mt-0">{booking.status.replaceAll("_", " ")}</span></article>)}</div> : <div className="mt-7 rounded-3xl border border-dune bg-white p-8"><h2 className="font-display text-2xl">Nothing booked just yet.</h2><p className="mt-2 text-sm text-slate">When you make a reservation request, you’ll find its progress here.</p><a href="/stays" className="btn btn-gold mt-5 inline-flex">Explore stays</a></div>}
  </section>;
}
