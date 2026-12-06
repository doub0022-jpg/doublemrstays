import { NextResponse } from "next/server";
import { SITE } from "@/lib/config";
const hits=new Map<string,number[]>();
const clean=(value:unknown,max:number)=>typeof value==="string"?value.replace(/[\u0000-\u001F\u007F]/g,"").trim().slice(0,max):"";
const htmlEscape=(value:string)=>value.replace(/[&<>"']/g,(ch)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]??ch));
export async function POST(req:Request){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown",now=Date.now();
 const recent=(hits.get(ip)??[]).filter(t=>now-t<600_000);
 if(recent.length>=5)return NextResponse.json({error:"Too many requests. Please try again later."},{status:429});
 hits.set(ip,[...recent,now]);
 const body=await req.json().catch(()=>null);
 if(!body || typeof body!=="object" || Array.isArray(body))return NextResponse.json({error:"Invalid request"},{status:400});
 if(clean((body as Record<string,unknown>).website,200))return NextResponse.json({ok:true});
 if(JSON.stringify(body).length>5000)return NextResponse.json({error:"Request is too large"},{status:413});
 const b=body as Record<string,unknown>;
 const name=clean(b.name,100),email=clean(b.email,254).toLowerCase(),phone=clean(b.phone,40),service=clean(b.service,80);
 const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
 const phoneOk=/^[+0-9() .-]{7,40}$/.test(phone);
 if(name.length<2 || !emailOk || !phoneOk || !service || /[\r\n]/.test(service))return NextResponse.json({error:"Please provide a valid name, email, phone number and service."},{status:400});
 if(!process.env.DATABASE_URL)return NextResponse.json({error:"The enquiry service is not configured yet."},{status:503});
 const details={destination:clean(b.destination,120),date:clean(b.date,80),budget:clean(b.budget,80),guests:clean(b.guests,10),notes:clean(b.notes,2000),listingId:clean(b.listingId,120)};
 let enquiryId:string;
 try{
  const {db}=await import("@/lib/db");
  const saved=await db.enquiry.create({data:{name,email,phone,service,details}});
  enquiryId=saved.id;
 }catch{return NextResponse.json({error:"We could not securely save your enquiry. Please try again."},{status:503});}
 const key=process.env.RESEND_API_KEY,from=process.env.ENQUIRY_FROM;
 if(!key || !from)return NextResponse.json({ok:true,enquiryId,emailSent:false},{status:202});
 const fields={name,email,phone,service,...details};
 const html=Object.entries(fields).map(([k,v])=>"<p><b>"+htmlEscape(k)+":</b> "+htmlEscape(String(v??""))+"</p>").join("");
 try{
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to:SITE.email,reply_to:email,subject:"DOUBLEMRSTAYS enquiry: "+service,html}),cache:"no-store"});
  return NextResponse.json({ok:true,enquiryId,emailSent:response.ok},{status:202});
 }catch{return NextResponse.json({ok:true,enquiryId,emailSent:false},{status:202});}
}
