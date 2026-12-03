import { db } from "@/lib/db";
export default async function Enquiries() {
  const rows = await db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (<div><h1 className="mb-6 text-3xl">Enquiries</h1><ul className="space-y-3">{rows.map((e) => (<li key={e.id} className="border border-charcoal/10 bg-white p-4 text-sm">
    <p className="font-medium">{e.service} · {e.createdAt.toDateString()}</p><p>{e.name} · {e.email} · {e.phone}</p></li>))}</ul></div>);
}
