import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

const LINKS = [
  ["Overview", "/admin"],
  ["Listings", "/admin/listings"],
  ["Bookings", "/admin/bookings"],
  ["Enquiries", "/admin/enquiries"],
  ["Customers", "/admin/customers"],
  ["Destinations", "/admin/destinations"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-ivory pt-24 md:flex">
      <nav aria-label="Admin" className="w-full shrink-0 bg-emerald-deep p-4 text-ivory md:w-52">
        <ul className="flex w-full flex-nowrap gap-2 overflow-x-auto overscroll-x-contain pb-1 md:block md:space-y-2 md:overflow-visible md:pb-0">
          {LINKS.map(([label, href]) => (
            <li key={href} className="shrink-0 md:shrink">
              <Link
                href={href}
                className="block min-h-[44px] whitespace-nowrap px-3 py-3 text-sm hover:bg-ivory/10 hover:text-gold focus-visible:bg-ivory/10 md:whitespace-normal md:px-2"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0 flex-1 p-4 sm:p-6">{children}</div>
    </div>
  );
}
