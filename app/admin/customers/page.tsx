import { db } from "@/lib/db";
export default async function Customers() {
  const rows = await db.customer.findMany({ orderBy: { name: "asc" } });
  return (<div><h1 className="mb-6 text-3xl">Customers</h1><ul className="divide-y divide-charcoal/10 bg-white">{rows.map((c) => <li key={c.id} className="p-4 text-sm">{c.name} · {c.email} {c.phone ?? ""}</li>)}</ul></div>);
}
