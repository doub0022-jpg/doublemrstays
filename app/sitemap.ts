import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { listingSlug } from "@/lib/slug";
const paths=["/","/stays","/cars","/yachts","/experiences","/destinations","/concierge","/membership","/lagos-edit","/about","/contact","/legal/terms","/legal/privacy","/legal/cancellation","/legal/cookies","/legal/faq"];
const categoryPath:Record<string,string>={STAYS:"stays",MOBILITY:"cars",CRUISES:"yachts",EXPERIENCES:"experiences"};
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=(process.env.NEXT_PUBLIC_APP_URL||process.env.NEXT_PUBLIC_SITE_URL||"https://doublemrstays.vercel.app").replace(/\/$/,"");
 const now=new Date();
 const entries:MetadataRoute.Sitemap=paths.map(path=>({url:`${base}${path}`,lastModified:now,changeFrequency:path==="/"?"weekly":"monthly",priority:path==="/"?1:0.6}));
 if(!process.env.DATABASE_URL)return entries;
 try{
  const [guides,listings]=await Promise.all([db.guide.findMany({where:{published:true},select:{slug:true,updatedAt:true}}),db.listing.findMany({where:{verified:true},select:{title:true,category:true,updatedAt:true}})]);
  entries.push(...guides.map(g=>({url:`${base}/lagos-edit/${g.slug}`,lastModified:g.updatedAt,changeFrequency:"monthly" as const,priority:0.55})));
  entries.push(...listings.flatMap(l=>{const category=categoryPath[l.category];return category?[{url:`${base}/${category}/${listingSlug(l.title)}`,lastModified:l.updatedAt,changeFrequency:"weekly" as const,priority:0.65}]:[];}));
 }catch{/* static sitemap remains available during database maintenance */}
 return entries;
}