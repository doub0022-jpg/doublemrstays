import {NextResponse} from "next/server";
import {SITE} from "@/lib/config";
import {enforceRateLimit,sameOriginPost,rateLimitResponse} from "@/lib/rate-limit";

export async function POST(req:Request){
 if(!sameOriginPost(req))return NextResponse.json({error:"Cross-origin request rejected."},{status:403});
 const rate=await enforceRateLimit(req,"enquiry-create",5);
 if(!rate.allowed)return rateLimitResponse(rate);
 const length=Number(req.headers.get("content-length")||0);
 if(length>5000)return NextResponse.json({error:"Request too large."},{status:413});
 const b=await req.json().catch(()=>null);
 if(!b||typeof b!=="object"||Array.isArray(b))return NextResponse.json({error:"Invalid request."},{status:400});
 if(b.website)return NextResponse.json({ok:true});
 const name=typeof b.name==="string"?b.name.trim().slice(0,120):"";
 const email=typeof b.email==="string"?b.email.trim().toLowerCase().slice(0,180):"";
 const phone=typeof b.phone==="string"?b.phone.trim().slice(0,40):"";
 const service=typeof b.service==="string"?b.service.trim().slice(0,100):"";
 if(name.length<2||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!phone||!service)return NextResponse.json({error:"Please provide valid contact details and a service."},{status:400});
 if(process.env.DATABASE_URL){
  const {db}=await import("@/lib/db");
  await db.enquiry.create({data:{name,email,phone,service,details:{message:typeof b.message==="string"?b.message.slice(0,2000):""}}});
 }
 const key=process.env.RESEND_API_KEY;
 if(!key||!process.env.ENQUIRY_FROM)return NextResponse.json({error:"Email is not configured."},{status:503});
 const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
 const html=[["Name",name],["Email",email],["Phone",phone],["Service",service],["Message",typeof b.message==="string"?b.message.slice(0,2000):""]].map(([k,v])=>"<p><b>"+k+":</b> "+esc(v)+"</p>").join("");
 const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.ENQUIRY_FROM,to:SITE.email,reply_to:email,subject:"Enquiry: "+service,html})});
 return sent.ok?NextResponse.json({ok:true}):NextResponse.json({error:"Unable to send your enquiry right now."},{status:502});
}
