import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/app/login/actions";
import { redirect } from "next/navigation";
export default async function Account() {
  const c = await getCustomer(); if (!c) redirect("/login");
  const bookings = await db.booking.findMany({ where: { customerId: c.id }, include: { listing: true }, orderBy: { createdAt: "desc" } });
  return (<main className="pb-24 pt-32"><div className="mx-auto max-w-4xl px-6">
    <h1 className="text-4xl">Welcome, {c.name}</h1>
    <h2 className="mb-4 mt-10 text-2xl">Your booking requests</h2>
    {bookings.length === 0 ? <p className="text-charcoal/70">No requests yet.</p> : (
      <ul className="divide-y divide-charcoal/10 bg-white">{bookings.map((b) => (
        <li key={b.id} className="flex justify-between p-4 text-sm"><span>{b.reference} · {b.listing.title}</span><span className="uppercase tracking-widest text-gold-dark">{b.status.replace("_", " ")}</span></li>))}</ul>)}
    <form action={logout} className="mt-10"><button className="btn-dark">Sign out</button></form>
  </div></main>);
}
