import { NextResponse } from "next/server";
import { paymentsEnabled, verifyPaystack } from "@/lib/payments";
export async function POST(req:Request){
 if(!paymentsEnabled())return NextResponse.json({error:"Payments are disabled in demonstration mode"},{status:503});
 const body=await req.json().catch(()=>null);
 if(typeof body?.reference!=="string" || body.reference.length>180)return NextResponse.json({error:"Invalid payment reference"},{status:400});
 const ok=await verifyPaystack(body.reference);
 return NextResponse.json({ok},{status:ok?200:422});
}
