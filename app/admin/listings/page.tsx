import Link from "next/link";
import { db } from "@/lib/db";
import { deleteListing } from "../actions";
export default async function Listings() {
  const rows = await db.listing.findMany({ include: { destination: true }, orderBy: { title: "asc" } });
  return (<div><div className="mb-6 flex items-center justify-between"><h1 className="text-3xl">Listings</h1><Link href="/admin/listings/new" className="btn-dark">Add listing</Link></div>
    <ul className="divide-y divide-charcoal/10 bg-white">{rows.map((r) => (<li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
      <span>{r.title} · {r.category.toLowerCase()} · {r.destination.name} · {r.verified ? "Live" : "Hidden"}</span>
      <span className="flex gap-2"><Link href={`/admin/listings/${r.id}`} className="btn-dark">Edit</Link>
        <form action={deleteListing}><input type="hidden" name="id" value={r.id} /><button className="btn border border-charcoal/30">Delete</button></form></span></li>))}</ul>
    {rows.length === 0 && <p className="text-charcoal/70">No listings yet. Add your first verified listing.</p>}</div>);
}
