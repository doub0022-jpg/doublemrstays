import Link from "next/link";
import { NAV } from "@/lib/config";
export default function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 text-ivory">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-serif text-xl tracking-[0.2em]">DOUBLEMRSTAYS</Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm xl:flex">
          {NAV.slice(1).map(([l, h]) => <Link key={h} href={h} className="hover:text-gold">{l}</Link>)}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/search" className="text-sm underline-offset-4 hover:underline">Search</Link>
          <Link href="/account" className="text-sm underline-offset-4 hover:underline">My account</Link>
          <Link href="/concierge" className="btn-gold">Book / Enquire</Link>
          <details className="relative xl:hidden">
            <summary className="btn-ghost list-none" aria-label="Menu">Menu</summary>
            <nav aria-label="Mobile" className="absolute right-0 mt-2 w-56 bg-emerald-deep p-4 shadow-xl">
              {NAV.map(([l, h]) => <Link key={h} href={h} className="block py-2 text-sm hover:text-gold">{l}</Link>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
