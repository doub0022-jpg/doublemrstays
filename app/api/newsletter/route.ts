import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SITE } from "@/lib/config";
const hits=new Map<string,number[]>();
const escapeHtml=(v:string)=>v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]??c));
export async function POST(req:Request){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown",now=Date.now();
 const recent=(hits.get(ip)??[]).filter(t=>now-t<3600000);
 if(recent.length>=3)return NextResponse.json({error:"Please try again later."},{status:429});
 hits.set(ip,[...recent,now]);
 const body=await req.json().catch(()=>null);
 const email=typeof body?.email==="string"?body.email.trim().toLowerCase().slice(0,254):"";
 if(body?.consent!==true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"Enter a valid email and confirm your consent."},{status:400});
 if(!process.env.DATABASE_URL)return NextResponse.json({error:"Newsletter sign-up is not configured yet."},{status:503});
 const existing=await db.newsletterSubscription.findUnique({where:{email}});
 const subscription=await db.newsletterSubscription.upsert({
  where:{email},
  update:{consentedAt:new Date(),unsubscribedAt:null},
  create:{email,unsubscribeToken:crypto.randomUUID()}
 });
 let emailSent=false;
 const key=process.env.RESEND_API_KEY,from=process.env.ENQUIRY_FROM,site=process.env.NEXT_PUBLIC_SITE_URL;
 if(!existing && key && from && site){
  try{
   const unsubscribe=new URL("/newsletter/unsubscribe?token="+encodeURIComponent(subscription.unsubscribeToken),site).toString();
   const html="<p>Thank you for subscribing to DOUBLEMRSTAYS updates.</p><p><a href=\""+escapeHtml(unsubscribe)+"\">Unsubscribe</a></p>";
   const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to:email,subject:"DOUBLEMRSTAYS updates",html}),cache:"no-store"});
   emailSent=sent.ok;
  }catch{emailSent=false;}
 }
 return NextResponse.json({ok:true,emailSent},{status:202});
}
