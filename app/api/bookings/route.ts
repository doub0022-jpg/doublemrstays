import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { quoteListing } from "@/lib/pricing";
import { createBookingHold } from "@/lib/booking";
import { sendBookingReceived } from "@/lib/booking-email";
import {enforceRateLimit,sameOriginPost,rateLimitResponse} from "@/lib/rate-limit";
export async function POST(req:Request){
 if(!sameOriginPost(req))return NextResponse.json({error:"Cross-origin request rejected."},{status:403});const rate=await enforceRateLimit(req,"booking-create",8);if(!rate.allowed)return rateLimitResponse(rate);

 const b=await req.json().catch(()=>null);const start=new Date(b?.start),end=new Date(b?.end),guests=Number(b?.guests);
 if(!b?.listingId||!Number.isFinite(+start)||!Number.isFinite(+end)||end<=start||!Number.isInteger(guests)||guests<1||typeof b?.name!=="string"||!b.name.trim()||typeof b?.email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)||typeof b?.phone!=="string"||!b.phone.trim())return NextResponse.json({error:"Please complete valid dates and contact details."},{status:400});
 const listing=await db.listing.findFirst({where:{id:b.listingId,verified:true}});if(!listing||guests>listing.capacity)return NextResponse.json({error:"This listing is not available for checkout."},{status:404});
 try{
  const {quote}=await quoteListing(listing.id,start,end,Array.isArray(b.addOns)?b.addOns:[]);
  let customer=null;if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){try{customer=await getCustomer();}catch{/* Guest checkout remains available when Auth is not configured. */}}
  const booking=await createBookingHold({listingId:listing.id,start,end,guests,guestName:b.name.trim().slice(0,120),guestEmail:b.email.trim().toLowerCase(),guestPhone:b.phone.trim().slice(0,40),customerId:customer?.id,quote,totalKobo:quote.totalKobo,policy:["flexible","moderate","strict"].includes(b.policy)?b.policy:"moderate"});
  await sendBookingReceived({email:b.email.trim().toLowerCase(),name:b.name.trim(),reference:booking.reference,listing:listing.title,start,end,totalKobo:quote.totalKobo}).catch(()=>{});
  return NextResponse.json({bookingId:booking.id,reference:booking.reference,status:booking.status,expiresAt:booking.holdExpiresAt,totalKobo:booking.totalKobo});
 }catch(e){const message=e instanceof Error?e.message:"Unable to reserve dates";return NextResponse.json({error:message==="DATES_UNAVAILABLE"?"Those dates are no longer available.":message},{status:409});}
}
