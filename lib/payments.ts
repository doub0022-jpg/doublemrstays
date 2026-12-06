import { createHmac,timingSafeEqual,randomBytes } from "crypto";
import { db } from "@/lib/db";
export const paymentsEnabled=()=>process.env.NEXT_PUBLIC_DEMO_MODE==="false"&&!!process.env.PAYSTACK_SECRET_KEY;
export function validPaystackSignature(raw:string,signature:string|null){if(!signature||!process.env.PAYSTACK_SECRET_KEY)return false;const expected=createHmac("sha512",process.env.PAYSTACK_SECRET_KEY).update(raw).digest();let supplied:Buffer;try{supplied=Buffer.from(signature,"hex");}catch{return false;}return expected.length===supplied.length&&timingSafeEqual(expected,supplied);}
export async function initializePaystack(bookingId:string){
 const booking=await db.booking.findUnique({where:{id:bookingId}});
 if(!booking||booking.status!=="HELD"||!booking.holdExpiresAt||booking.holdExpiresAt<=new Date()||!booking.totalKobo||!booking.guestEmail)throw new Error("Booking hold expired or invalid");
 const reference="DMR-"+booking.reference+"-"+randomBytes(12).toString("hex");
 const base=process.env.NEXT_PUBLIC_APP_URL||(process.env.VERCEL_URL?"https://"+process.env.VERCEL_URL:"http://localhost:3000");
 const response=await fetch("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:`Bearer ${process.env.PAYSTACK_SECRET_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({email:booking.guestEmail,amount:booking.totalKobo,currency:"NGN",reference,callback_url:base+"/checkout/confirmation?reference="+encodeURIComponent(reference),metadata:{bookingId:booking.id,bookingReference:booking.reference}})});
 const result=await response.json();if(!response.ok||!result.status||!result.data?.authorization_url)throw new Error(result.message||"Paystack initialization failed");
 await db.payment.create({data:{bookingId:booking.id,provider:"paystack",providerRef:reference,amountKobo:booking.totalKobo,kind:"full",status:"pending"}});
 return {authorizationUrl:result.data.authorization_url,reference};
}
export async function verifyPaystack(reference:string){
 if(!reference||!process.env.PAYSTACK_SECRET_KEY)return false;
 const payment=await db.payment.findUnique({where:{providerRef:reference},include:{booking:true}});
 if(!payment||payment.provider!=="paystack")return false;
 const r=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{headers:{Authorization:`Bearer ${process.env.PAYSTACK_SECRET_KEY}`},cache:"no-store"});
 if(!r.ok)return false;const payload=await r.json(),t=payload?.data;
 if(t?.status!=="success"||t.reference!==reference||t.currency!=="NGN"||t.amount!==payment.amountKobo||t.amount!==payment.booking.totalKobo)return false;
 await db.$transaction(async tx=>{await tx.payment.update({where:{id:payment.id},data:{status:"success",verifiedAt:new Date()}});await tx.booking.updateMany({where:{id:payment.bookingId,status:"HELD"},data:{status:"PAID",holdExpiresAt:null}});await tx.booking.updateMany({where:{id:payment.bookingId,status:"PAID"},data:{status:"CONFIRMED"}});});
 return true;
}
