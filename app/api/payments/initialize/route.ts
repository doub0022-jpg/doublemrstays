import { NextResponse } from "next/server";
import { initializePaystack,paymentsEnabled } from "@/lib/payments";
export async function POST(req:Request){
 if(!paymentsEnabled())return NextResponse.json({error:"Paystack test payments are not configured."},{status:503});
 const {bookingId}=await req.json().catch(()=>({}));
 if(typeof bookingId!=="string")return NextResponse.json({error:"Booking reference required."},{status:400});
 try{return NextResponse.json(await initializePaystack(bookingId));}
 catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to initialize payment."},{status:400});}
}
