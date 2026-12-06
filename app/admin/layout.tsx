import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
const LINKS = [["Overview", "/admin"], ["Listings", "/admin/listings"], ["Bookings", "/admin/bookings"], ["Enquiries", "/admin/enquiries"], ["Customers", "/admin/customers"], ["Destinations", "/admin/destinations"], ["Newsletter", "/admin/newsletter"]];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (<div className="min-h-screen bg-ivory pt-24 md:flex"><nav aria-label="Admin" className="bg-emerald-deep p-4 text-ivory md:w-52"><ul className="flex gap-4 overflow-x-auto md:block md:space-y-2">
    {LINKS.map(([l, h]) => <li key={h}><Link href={h} className="block min-h-[44px] py-3 text-sm hover:text-gold">{l}</Link></li>)}</ul></nav><div className="flex-1 p-6">{children}</div></div>);
}
