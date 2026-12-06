import { NextResponse } from "next/server";
import { paymentsEnabled,verifyPaystack } from "@/lib/payments";
import {enforceRateLimit,sameOriginPost,rateLimitResponse} from "@/lib/rate-limit";
export async function POST(req:Request){
 if(!sameOriginPost(req))return NextResponse.json({error:"Cross-origin request rejected."},{status:403});const rate=await enforceRateLimit(req,"payment-verify",20);if(!rate.allowed)return rateLimitResponse(rate);
if(!paymentsEnabled())return NextResponse.json({error:"Payments are disabled."},{status:503});const {reference}=await req.json().catch(()=>({}));if(typeof reference!=="string")return NextResponse.json({ok:false},{status:400});return NextResponse.json({ok:await verifyPaystack(reference)});}
