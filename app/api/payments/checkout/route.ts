import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { initPaystack, paymentsEnabled } from "@/lib/payments";
export async function POST(req:Request){
 if(!paymentsEnabled())return NextResponse.json({error:"Payments are disabled in demonstration mode"},{status:503});
 const customer=await getCustomer();
 if(!customer)return NextResponse.json({error:"Sign in required"},{status:401});
 const body=await req.json().catch(()=>null);
 if(typeof body?.bookingId!=="string" || !body.bookingId)return NextResponse.json({error:"Invalid booking request"},{status:400});
 const booking=await db.booking.findFirst({where:{id:body.bookingId,customerId:customer.id},select:{id:true,status:true}});
 if(!booking)return NextResponse.json({error:"Booking not found"},{status:404});
 const kind=booking.status==="DEPOSIT_PAID"?"full":booking.status==="APPROVED"?"deposit":null;
 if(!kind)return NextResponse.json({error:"This booking is not approved for payment"},{status:409});
 try{const payment=await initPaystack(booking.id,kind);return NextResponse.json({authorization_url:payment.authorization_url,reference:payment.reference});}
 catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Could not start payment"},{status:400});}
}
