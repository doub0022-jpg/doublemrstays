import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import WishlistSync from "@/components/WishlistSync";
import { logout } from "@/app/login/actions";

const links = [
  ["/account", "Overview"], ["/account/bookings", "Bookings"],
  ["/account/saved", "Saved"], ["/account/profile", "Profile"],
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCustomer();
  if (!customer) redirect("/sign-in");
  return <main className="min-h-screen bg-pearl pb-20 pt-28">
    <WishlistSync />
    <div className="site-container">
      <div className="mb-8 border-b border-dune pb-6">
        <p className="eyebrow">YOUR ACCOUNT</p><p className="mt-2 font-display text-3xl">Good to have you here, {customer.name.split(" ")[0]}.</p>
        <nav aria-label="Account navigation" className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {links.map(([href, label]) => <Link key={href} href={href} className="shrink-0 rounded-full border border-dune bg-white px-4 py-2 text-xs font-semibold text-lagoon hover:bg-sand">{label}</Link>)}
        </nav>
        <form action={logout} className="mt-3 flex justify-end"><button className="text-xs font-semibold text-slate underline underline-offset-4">Sign out</button></form>
      </div>
      {children}
    </div>
  </main>;
}
