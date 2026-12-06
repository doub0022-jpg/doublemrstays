import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentsEnabled,validPaystackSignature,verifyPaystack } from "@/lib/payments";
export async function POST(req:Request){
 if(!paymentsEnabled())return NextResponse.json({error:"disabled"},{status:503});const raw=await req.text();
 if(!validPaystackSignature(raw,req.headers.get("x-paystack-signature")))return NextResponse.json({error:"invalid signature"},{status:401});
 let event:any;try{event=JSON.parse(raw);}catch{return NextResponse.json({error:"invalid JSON"},{status:400});}
 const reference=typeof event?.data?.reference==="string"?event.data.reference:null;const eventId=String(event?.data?.id??reference??"unknown")+":"+String(event?.event??"unknown");
 try{await db.$executeRaw`INSERT INTO public.payment_events(provider,event_id,event_type,provider_reference) VALUES ('paystack',${eventId},${String(event.event??"unknown")},${reference}) ON CONFLICT(provider,event_id) DO NOTHING`;}catch{return NextResponse.json({error:"event store unavailable"},{status:500});}
 const rows=await db.$queryRaw<Array<{processed_at:Date|null}>>`SELECT processed_at FROM public.payment_events WHERE provider='paystack' AND event_id=${eventId} LIMIT 1`;
 if(rows[0]?.processed_at)return NextResponse.json({received:true,duplicate:true});
 if(event.event==="charge.success"&&reference){const ok=await verifyPaystack(reference);if(!ok){const payment=await db.payment.findUnique({where:{providerRef:reference},select:{status:true}});if(payment?.status!=="needs_review")return NextResponse.json({error:"verification failed"},{status:400});}}
 await db.$executeRaw`UPDATE public.payment_events SET processed_at=now() WHERE provider='paystack' AND event_id=${eventId}`;
 return NextResponse.json({received:true});
}
