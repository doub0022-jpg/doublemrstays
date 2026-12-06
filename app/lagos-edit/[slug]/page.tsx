export const dynamic = "force-dynamic";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import Link from "next/link";
import Image from "next/image";
import {db} from "@/lib/db";

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;
 const guide=await db.guide.findFirst({where:{slug,published:true}});
 if(!guide)return {};
 return {title:guide.title,description:guide.excerpt,alternates:{canonical:"/lagos-edit/"+guide.slug},openGraph:{title:guide.title,description:guide.excerpt,images:guide.heroImage?[{url:guide.heroImage,alt:guide.title}]:[]}};
}
export default async function GuideArticle({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const guide=await db.guide.findFirst({where:{slug,published:true}});
 if(!guide)notFound();
 const related=await db.listing.findMany({where:{verified:true,category:"STAYS",destination:{name:"Lagos"}},take:3,orderBy:{title:"asc"}});
 const paragraphs=guide.body.split(/\\r?\\n\\s*\\r?\\n/);
 return <main className="bg-pearl pb-24 pt-28"><article className="mx-auto max-w-5xl px-5">
  <Link href="/lagos-edit" className="eyebrow">← THE LAGOS EDIT</Link>
  <header className="mx-auto max-w-4xl py-12 text-center"><p className="eyebrow">{guide.category}{guide.isDemo?" · DEMO EDITORIAL":""}</p><h1 className="mt-5 font-display text-5xl leading-[1.04] sm:text-7xl">{guide.title}</h1><p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate">{guide.excerpt}</p></header>
  {guide.heroImage&&<div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-sand"><Image src={guide.heroImage} alt={guide.title} fill priority sizes="(max-width: 1024px) 100vw, 960px" className="object-cover"/></div>}
  <div className="mx-auto max-w-2xl py-12">{paragraphs.map((p,i)=><p key={i} className="mb-6 text-base leading-8 text-ink/80">{p}</p>)}</div>
 </article>
 <section className="mx-auto max-w-6xl px-5"><div className="flex items-end justify-between gap-4"><div><p className="eyebrow">STAY A LITTLE LONGER</p><h2 className="mt-3 font-display text-4xl">Related Lagos stays.</h2></div><Link href="/stays" className="text-sm underline">View all stays ↗</Link></div>
  {related.length?<div className="mt-7 grid gap-5 md:grid-cols-3">{related.map(x=><Link key={x.id} href={"/listing/"+x.id} className="overflow-hidden rounded-2xl border border-dune bg-white">{x.images[0]&&<div className="relative aspect-[4/3]"><Image src={x.images[0]} alt={x.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover"/></div>}<div className="p-5"><h3 className="font-display text-2xl">{x.title}</h3><p className="mt-2 text-xs text-slate">{x.type} · Lagos</p></div></Link>)}</div>:<p className="mt-6 text-sm text-slate">Lagos stays will appear here as verified listings are added.</p>}
  <div className="mt-14 rounded-3xl bg-sand p-8 sm:p-12"><p className="eyebrow">CONSIDER IT ARRANGED</p><h2 className="mt-3 font-display text-4xl">Plan this with concierge.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-slate">Tell us what you would like to do. We can help coordinate the details around your dates and preferences.</p><Link href="/concierge?service=custom" className="btn btn-dark mt-6">Plan with concierge ↗</Link></div>
 </section></main>;
}
