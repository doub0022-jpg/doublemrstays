import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
import { parsePaymentReference } from "./payment-reference";

export const paymentsEnabled = () => process.env.NEXT_PUBLIC_DEMO_MODE === "false" && !!process.env.PAYSTACK_SECRET_KEY;

async function verifiedTotal(bookingId: string) {
 const payments = await db.payment.findMany({ where:{ bookingId, verifiedAt:{ not:null } }, select:{ amountKobo:true, kind:true } });
 return { total:payments.reduce((sum,p)=>sum+p.amountKobo,0), hasDeposit:payments.some(p=>p.kind==="deposit") };
}

export async function initPaystack(bookingId:string, kind:"deposit"|"full") {
 if (!paymentsEnabled()) throw new Error("Payments are not enabled");
 const b=await db.booking.findUniqueOrThrow({where:{id:bookingId},include:{customer:true}});
 if (!["APPROVED","DEPOSIT_PAID"].includes(b.status) || !b.totalKobo) throw new Error("Booking not approved for payment");
 const paid=await verifiedTotal(b.id);
 if (kind==="deposit" && (b.status!=="APPROVED" || paid.hasDeposit)) throw new Error("A deposit has already been paid");
 const amount=kind==="deposit" ? Math.round(b.totalKobo*0.3) : b.totalKobo-paid.total;
 if (!Number.isSafeInteger(amount) || amount<=0) throw new Error("No payment balance is due");
 const response=await fetch("https://api.paystack.co/transaction/initialize",{
  method:"POST",
  headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY,"Content-Type":"application/json"},
  body:JSON.stringify({email:b.customer.email,amount,reference:b.reference+"-"+kind+"-"+Date.now(),currency:"NGN",...(process.env.NEXT_PUBLIC_SITE_URL?{callback_url:process.env.NEXT_PUBLIC_SITE_URL+"/payment/return"}:{})}),
  cache:"no-store"
 });
 const payload=await response.json().catch(()=>null);
 if(!response.ok || !payload?.status || !payload?.data?.authorization_url || !payload?.data?.reference) throw new Error("Payment provider could not initialize this transaction");
 return payload.data as {authorization_url:string;reference:string};
}

export async function verifyPaystack(reference:string) {
 if(!reference || !process.env.PAYSTACK_SECRET_KEY) return false;
 const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{
  headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY},cache:"no-store"
 });
 if(!response.ok) return false;
 const result=await response.json().catch(()=>null);
 const transaction=result?.data;
 if(transaction?.status!=="success" || transaction.currency!=="NGN" || transaction.reference!==reference) return false;
 const parsed=parsePaymentReference(reference);
 if(!parsed) return false;
 const booking=await db.booking.findUnique({where:{reference:parsed.bookingReference}});
 if(!booking?.totalKobo) return false;
 const existing=await db.payment.findUnique({where:{providerRef:reference}});
 if(existing) return existing.bookingId===booking.id && existing.amountKobo===transaction.amount;
 if(!["APPROVED","DEPOSIT_PAID"].includes(booking.status)) return false;
 const paid=await verifiedTotal(booking.id);
 if(parsed.kind==="deposit" && (booking.status!=="APPROVED" || paid.hasDeposit)) return false;
 const expected=parsed.kind==="deposit" ? Math.round(booking.totalKobo*0.3) : booking.totalKobo-paid.total;
 if(!Number.isSafeInteger(expected) || expected<=0 || !Number.isInteger(transaction.amount) || transaction.amount!==expected) return false;
 await db.payment.upsert({
  where:{providerRef:reference},
  update:{},
  create:{bookingId:booking.id,provider:"paystack",providerRef:reference,amountKobo:transaction.amount,kind:parsed.kind,verifiedAt:new Date()}
 });
 const newTotal=paid.total+transaction.amount;
 await db.booking.update({where:{id:booking.id},data:{status:newTotal>=booking.totalKobo?"PAID":"DEPOSIT_PAID"}});
 return true;
}

export const validPaystackSignature=(raw:string,sig:string|null)=>{
 if(!sig || !process.env.PAYSTACK_SECRET_KEY) return false;
 const expected=createHmac("sha512",process.env.PAYSTACK_SECRET_KEY).update(raw).digest("hex");
 const supplied=Buffer.from(sig,"utf8"),calculated=Buffer.from(expected,"utf8");
 return supplied.length===calculated.length && timingSafeEqual(supplied,calculated);
};
