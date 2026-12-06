import { NextResponse } from "next/server";
import { paymentsEnabled,verifyPaystack } from "@/lib/payments";
export async function POST(req:Request){if(!paymentsEnabled())return NextResponse.json({error:"Payments are disabled."},{status:503});const {reference}=await req.json().catch(()=>({}));if(typeof reference!=="string")return NextResponse.json({ok:false},{status:400});return NextResponse.json({ok:await verifyPaystack(reference)});}
