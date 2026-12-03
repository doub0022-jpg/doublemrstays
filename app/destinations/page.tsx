import Link from "next/link";
import { DESTINATIONS } from "@/lib/data";
export default function Destinations() {
  return (<main className="pb-24 pt-32"><div className="mx-auto max-w-7xl px-6"><h1 className="text-5xl">Destinations</h1>
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{DESTINATIONS.map((d) => (
      <Link key={d} href={`/stays?destination=${d}`} className="flex aspect-[3/4] items-end bg-emerald-deep p-6 text-ivory"><h2 className="text-2xl">{d}</h2></Link>))}</div></div></main>);
}
