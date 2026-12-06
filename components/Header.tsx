import Link from "next/link";
import { NAV } from "@/lib/config";
export default function Header() {
 return <header className="relative z-30 border-b border-ivory/10 bg-[#173D32] text-ivory">
  <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">
   <Link href="/" aria-label="DOUBLEMRSTAYS home" className="whitespace-nowrap font-serif text-[15px] tracking-[.12em] sm:text-xl sm:tracking-[.18em]">DOUBLEMRSTAYS</Link>
   <nav aria-label="Main navigation" className="hidden items-center gap-5 text-xs tracking-wide xl:flex">
    {NAV.slice(1,6).map(([label,href])=><Link key={href} href={href} className="transition-colors hover:text-[#D5BC8C]">{label}</Link>)}
   </nav>
   <div className="flex items-center gap-3">
    <Link href="/concierge" className="inline-flex min-h-11 items-center bg-[#C5A46D] px-3 text-[9px] font-semibold uppercase tracking-wider text-[#242424] transition-colors hover:bg-[#E0C99D] sm:px-5 sm:text-[10px]">Book / Enquire</Link>
    <details className="relative xl:hidden">
     <summary className="inline-flex min-h-11 cursor-pointer list-none items-center border border-ivory/50 px-3 text-xs">Menu</summary>
     <nav aria-label="Mobile navigation" className="absolute right-0 top-full mt-2 w-60 border border-ivory/10 bg-[#173D32] p-4 shadow-xl">
      {NAV.map(([label,href])=><Link key={href} href={href} className="block border-b border-ivory/10 py-3 text-sm last:border-0 hover:text-[#D5BC8C]">{label}</Link>)}
     </nav>
    </details>
   </div>
  </div>
 </header>;
}
