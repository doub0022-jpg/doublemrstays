import {NextResponse} from "next/server";
import {randomUUID} from "crypto";
import {db} from "@/lib/db";
import {getPublicContactSettings} from "@/lib/site-settings";
import {enforceRateLimit,sameOriginPost,rateLimitResponse} from "@/lib/rate-limit";
const allowed=["airport-pickup","private-chef","security-escort","table-reservation","yacht-day","celebration-setup","custom"];
export async function POST(req:Request){
 if(!sameOriginPost(req))return NextResponse.json({error:"Cross-origin request rejected."},{status:403});const rate=await enforceRateLimit(req,"concierge-create",5);if(!rate.allowed)return rateLimitResponse(rate);

 const b=await req.json().catch(()=>null);if(!b||!allowed.includes(b.category)||typeof b.name!=="string"||!b.name.trim()||typeof b.email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)||typeof b.phone!=="string"||!b.phone.trim())return NextResponse.json({error:"Please complete your request and contact details."},{status:400});
 const text=(x:unknown,n=500)=>typeof x==="string"?x.trim().slice(0,n):"";const reference="DMR-C-"+randomUUID().slice(0,8).toUpperCase();
 const request=await db.conciergeRequest.create({data:{reference,status:"new",category:b.category,location:text(b.location,120),preferredDate:text(b.date,30),budget:text(b.budget,120),guests:Math.min(100,Math.max(1,Number(b.guests)||1)),name:text(b.name,120),email:text(b.email,180).toLowerCase(),phone:text(b.phone,40),details:text(b.details,2000)}});
 const site=await getPublicContactSettings();const key=process.env.RESEND_API_KEY;if(key&&process.env.ENQUIRY_FROM){const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));const html=[["Reference",reference],["Category",request.category],["Location",request.location||""],["Date",request.preferredDate||"Flexible"],["Budget",request.budget||"To discuss"],["Guests",String(request.guests||1)],["Name",request.name],["Email",request.email],["Phone",request.phone],["Details",request.details||""]].map(([k,v])=>"<p><b>"+k+":</b> "+esc(v)+"</p>").join("");const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.ENQUIRY_FROM,to:site.email,reply_to:request.email,subject:"Concierge request "+reference+" · DOUBLEMRSTAYS",html})});if(!sent.ok)return NextResponse.json({ok:true,reference,emailWarning:"Request saved; notification email could not be sent."});}
 return NextResponse.json({ok:true,reference,...(!key||!process.env.ENQUIRY_FROM?{emailWarning:"Request saved, but email notifications are not configured."}:{})});
}
