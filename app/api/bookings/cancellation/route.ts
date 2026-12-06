import {NextResponse} from "next/server";
import {getCustomer} from "@/lib/auth";
import {db} from "@/lib/db";
const clean=(v:unknown,max:number)=>typeof v==="string"?v.replace(/[\u0000-\u001F\u007F]/g,"").trim().slice(0,max):"";
const escape=(v:string)=>v.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
export async function POST(req:Request){
 const customer=await getCustomer();
 if(!customer)return NextResponse.json({error:"Sign in required"},{status:401});
 const body=await req.json().catch(()=>null),bookingId=clean(body?.bookingId,120),reason=clean(body?.reason,1000);
 if(!bookingId)return NextResponse.json({error:"Booking reference is required"},{status:400});
 const booking=await db.booking.findFirst({where:{id:bookingId,customerId:customer.id},include:{listing:true}});
 if(!booking)return NextResponse.json({error:"Booking not found"},{status:404});
 if(["REQUESTED","INFO_NEEDED"].includes(booking.status)){
  await db.booking.update({where:{id:booking.id},data:{status:"CANCELLED"}});
  return NextResponse.json({ok:true,cancelled:true,message:"Your unapproved booking request has been cancelled."});
 }
 if(!["APPROVED","DEPOSIT_PAID","PAID","CONFIRMED"].includes(booking.status))return NextResponse.json({error:"This booking cannot be cancelled from your account."},{status:409});
 const details={bookingId:booking.id,bookingReference:booking.reference,listing:booking.listing.title,start:booking.start.toISOString(),end:booking.end.toISOString(),guests:booking.guests,reason};
 const enquiry=await db.enquiry.create({data:{name:customer.name,email:customer.email,phone:customer.phone??"",service:"Cancellation request",details}});
 const key=process.env.RESEND_API_KEY,from=process.env.ENQUIRY_FROM;
 if(key&&from){
  const html="<p>Cancellation request received.</p><p><b>Booking:</b> "+escape(booking.reference)+"</p><p><b>Listing:</b> "+escape(booking.listing.title)+"</p><p><b>Customer:</b> "+escape(customer.name)+"</p><p><b>Reason:</b> "+escape(reason)+"</p>";
  try{await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to:process.env.ENQUIRY_TO??"hello@doublemrstays.com",reply_to:customer.email,subject:"Cancellation review: "+booking.reference,html}),cache:"no-store"});}catch{}
 }
 return NextResponse.json({ok:true,cancelled:false,enquiryId:enquiry.id,message:"Your cancellation request has been sent for review. The booking remains active until the team confirms the outcome. Refunds are not automatic."},{status:202});
}
