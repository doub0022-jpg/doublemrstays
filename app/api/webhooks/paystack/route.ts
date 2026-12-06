import { NextResponse } from "next/server";
import { paymentsEnabled, validPaystackSignature, verifyPaystack } from "@/lib/payments";
export async function POST(req:Request){
 if(!paymentsEnabled())return NextResponse.json({error:"disabled"},{status:503});
 const raw=await req.text();
 if(!validPaystackSignature(raw,req.headers.get("x-paystack-signature")))return NextResponse.json({error:"bad signature"},{status:401});
 let event:unknown;
 try{event=JSON.parse(raw);}catch{return NextResponse.json({error:"invalid payload"},{status:400});}
 const body=event as {event?:string;data?:{reference?:string}};
 if(body.event==="charge.success"){
  if(typeof body.data?.reference!=="string")return NextResponse.json({error:"missing reference"},{status:400});
  const verified=await verifyPaystack(body.data.reference);
  if(!verified)return NextResponse.json({error:"transaction not verified"},{status:422});
 }
 return NextResponse.json({ok:true});
}
