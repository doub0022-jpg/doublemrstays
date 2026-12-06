import type {Metadata} from "next";
export const metadata:Metadata={title:"My account",robots:{index:false,follow:false}};
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/app/login/actions";
import { redirect } from "next/navigation";
import Link from "next/link";
import PaymentCheckoutButton from "@/components/PaymentCheckoutButton";
import CancellationButton from "@/components/CancellationButton";
export default async function Account(){
 const c=await getCustomer();if(!c)redirect("/login");
 const bookings=await db.booking.findMany({where:{customerId:c.id},include:{listing:true,payments:{where:{verifiedAt:{not:null}}}},orderBy:{createdAt:"desc"}});
 return <main className="min-h-screen bg-ivory pb-24 pt-36"><div className="mx-auto max-w-5xl px-6"><p className="eyebrow">YOUR ACCOUNT</p><h1 className="mt-3 text-4xl">Welcome, {c.name}</h1><div className="mt-8 flex flex-wrap gap-3"><Link href="/wishlist" className="text-sm underline">Saved collection</Link><Link href="/compare" className="text-sm underline">Compare listings</Link><Link href="/plan" className="text-sm underline">Trip planner</Link></div>
 <h2 className="mb-4 mt-12 text-2xl">Your booking requests</h2>
 {bookings.length===0?<p className="text-sm text-charcoal/70">No requests yet. Your booking requests will appear here.</p>:<ul className="space-y-4">{bookings.map(b=>{const paid=b.payments.reduce((sum,p)=>sum+p.amountKobo,0),total=b.totalKobo??0,outstanding=Math.max(0,total-paid),kind=b.status==="DEPOSIT_PAID"?"full":"deposit";return <li key={b.id} className="border border-charcoal/10 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-gold-dark">{b.reference}</p><h3 className="mt-2 text-xl">{b.listing.title}</h3><p className="mt-1 text-xs text-charcoal/55">{b.start.toLocaleDateString("en-NG")} – {b.end.toLocaleDateString("en-NG")} · {b.guests} guests</p></div><span className="text-xs uppercase tracking-widest text-emerald">{b.status.replaceAll("_"," ")}</span></div>{total>0&&<div className="mt-5 grid gap-3 border-t border-charcoal/10 pt-4 text-sm sm:grid-cols-3"><p>Total: ₦{(total/100).toLocaleString("en-NG")}</p><p>Paid: ₦{(paid/100).toLocaleString("en-NG")}</p><p>Outstanding: ₦{(outstanding/100).toLocaleString("en-NG")}</p></div>}{outstanding>0&&(b.status==="APPROVED"||b.status==="DEPOSIT_PAID")&&process.env.NEXT_PUBLIC_DEMO_MODE==="false"&&<div className="mt-4"><PaymentCheckoutButton bookingId={b.id} kind={kind}/></div>}{["REQUESTED","INFO_NEEDED","APPROVED","DEPOSIT_PAID","PAID","CONFIRMED"].includes(b.status)&&<CancellationButton bookingId={b.id} status={b.status}/>}</li>;})}</ul>}
 <form action={logout} className="mt-12"><button className="btn-ghost border-charcoal/30 text-charcoal hover:bg-charcoal hover:text-ivory">Sign out</button></form>
 </div></main>;
}
