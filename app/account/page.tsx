import Link from "next/link";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AccountOverview() {
  const customer = await getCustomer();
  if (!customer) return null;
  const [bookings, saved] = await Promise.all([
    db.booking.count({ where: { customerId: customer.id } }),
    db.favourite.count({ where: { customerId: customer.id } }),
  ]);
  const cards = [
    { href: "/account/bookings", title: "Your bookings", value: bookings, note: "Track reservation requests and confirmed plans." },
    { href: "/account/saved", title: "Saved places", value: saved, note: "Return to the listings you have shortlisted." },
    { href: "/account/profile", title: "Your profile", value: "→", note: "Update your name and contact number." },
  ];
  return <section><h1 className="font-display text-4xl">Account overview</h1><p className="mt-2 text-sm text-slate">Your reservations, saved listings and personal details.</p>
    <div className="mt-7 grid gap-4 md:grid-cols-3">{cards.map((card) => <Link key={card.href} href={card.href} className="rounded-3xl border border-dune bg-white p-6 transition hover:shadow-soft"><p className="text-xs font-bold uppercase tracking-wider text-slate">{card.title}</p><p className="mt-4 font-display text-4xl">{card.value}</p><p className="mt-2 text-sm leading-6 text-slate">{card.note}</p><span className="mt-5 inline-block text-xs font-bold text-sunset-deep">View details →</span></Link>)}</div>
  </section>;
}
