import { db } from "@/lib/db";
export default async function Overview() {
  const [listings, pending, paid, enq, customers] = await Promise.all([db.listing.count(), db.booking.count({ where: { status: "REQUESTED" } }),
    db.payment.aggregate({ where: { verifiedAt: { not: null } }, _sum: { amountKobo: true } }), db.enquiry.count(), db.customer.count()]);
  const stat = (l: string, v: string | number) => (<div key={l} className="border border-charcoal/10 bg-white p-5"><p className="text-xs uppercase tracking-widest text-charcoal/60">{l}</p><p className="mt-2 font-serif text-3xl">{v}</p></div>);
  return (<div><h1 className="mb-6 text-3xl">Overview</h1><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
    {[stat("Listings", listings), stat("Pending requests", pending), stat("Verified payments (₦)", ((paid._sum.amountKobo ?? 0) / 100).toLocaleString("en-NG")), stat("Enquiries", enq), stat("Customers", customers)]}</div></div>);
}
