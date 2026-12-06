import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
import { parsePaymentReference } from "./payment-reference";

export const paymentsEnabled=()=>{
 if(process.env.NEXT_PUBLIC_DEMO_MODE!=="false"||!process.env.PAYSTACK_SECRET_KEY||!process.env.NEXT_PUBLIC_SITE_URL)return false;
 try{return new URL(process.env.NEXT_PUBLIC_SITE_URL).protocol==="https:";}catch{return false;}
};

async function verifiedTotal(bookingId:string){
 const payments=await db.payment.findMany({where:{bookingId,verifiedAt:{not:null}},select:{amountKobo:true,kind:true}});
 return {total:payments.reduce((sum,p)=>sum+p.amountKobo,0),hasDeposit:payments.some(p=>p.kind==="deposit")};
}

export async function initPaystack(bookingId:string,kind:"deposit"|"full"){
 if(!paymentsEnabled())throw new Error("Payments are not enabled");
 const b=await db.booking.findUniqueOrThrow({where:{id:bookingId},include:{customer:true}});
 if(!["APPROVED","DEPOSIT_PAID"].includes(b.status)||!b.totalKobo)throw new Error("Booking not approved for payment");
 const paid=await verifiedTotal(b.id);
 if(kind==="deposit"&&(b.status!=="APPROVED"||paid.hasDeposit))throw new Error("A deposit has already been paid");
 const amount=kind==="deposit"?Math.round(b.totalKobo*0.3):b.totalKobo-paid.total;
 if(!Number.isSafeInteger(amount)||amount<=0)throw new Error("No payment balance is due");
 let pending=await db.payment.findFirst({where:{bookingId:b.id,verifiedAt:null}});
 if(pending){
  if(pending.provider==="paystack"&&pending.kind===kind&&pending.amountKobo===amount&&pending.checkoutUrl)return {authorization_url:pending.checkoutUrl,reference:pending.providerRef};
  if(!pending.checkoutUrl&&Date.now()-pending.createdAt.getTime()>5*60*1000){
   await db.payment.delete({where:{providerRef:pending.providerRef}});
   pending=null;
  }else{
   throw new Error("A payment attempt is already being prepared or needs review. Please retry shortly or contact the concierge team.");
  }
 }
 const reference=b.reference+"-"+kind+"-"+Date.now();
 try{
  await db.$transaction(async(tx)=>{
   const inFlight=await tx.payment.findFirst({where:{bookingId:b.id,verifiedAt:null}});
   if(inFlight)throw new Error("A payment attempt is already in progress");
   await tx.payment.create({data:{bookingId:b.id,provider:"paystack",providerRef:reference,amountKobo:amount,kind,checkoutUrl:null}});
  },{isolationLevel:"Serializable"});
 }catch{
  const inFlight=await db.payment.findFirst({where:{bookingId:b.id,verifiedAt:null}});
  if(inFlight?.provider==="paystack"&&inFlight.kind===kind&&inFlight.amountKobo===amount&&inFlight.checkoutUrl)return {authorization_url:inFlight.checkoutUrl,reference:inFlight.providerRef};
  throw new Error("A payment attempt is already being prepared. Please retry shortly.");
 }
 try{
  const response=await fetch("https://api.paystack.co/transaction/initialize",{
   method:"POST",
   headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({email:b.customer.email,amount,reference,currency:"NGN",...(process.env.NEXT_PUBLIC_SITE_URL?{callback_url:new URL("/payment/return",process.env.NEXT_PUBLIC_SITE_URL).toString()}:{})}),
   cache:"no-store"
  });
  const payload=await response.json().catch(()=>null);
  if(!response.ok||!payload?.status||!payload?.data?.authorization_url||payload?.data?.reference!==reference)throw new Error("Payment provider could not initialize this transaction");
  await db.payment.update({where:{providerRef:reference},data:{checkoutUrl:payload.data.authorization_url}});
  return payload.data as {authorization_url:string;reference:string};
 }catch(error){
  await db.payment.deleteMany({where:{providerRef:reference,verifiedAt:null}}).catch(()=>({count:0}));
  throw error instanceof Error?error:new Error("Payment initialization failed");
 }
}

export async function verifyPaystack(reference:string){
 if(!reference||!process.env.PAYSTACK_SECRET_KEY)return false;
 const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{
  headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY},cache:"no-store"
 });
 if(!response.ok)return false;
 const result=await response.json().catch(()=>null);
 const transaction=result?.data;
 if(transaction?.status!=="success"||transaction.currency!=="NGN"||transaction.reference!==reference)return false;
 const parsed=parsePaymentReference(reference);
 if(!parsed||!Number.isInteger(transaction.amount))return false;
 try{
  return await db.$transaction(async(tx)=>{
   const booking=await tx.booking.findUnique({where:{reference:parsed.bookingReference}});
   if(!booking?.totalKobo)return false;
   const existing=await tx.payment.findUnique({where:{providerRef:reference}});
   if(existing?.verifiedAt)return existing.bookingId===booking.id&&existing.amountKobo===transaction.amount;
   if(existing&&(existing.bookingId!==booking.id||existing.provider!=="paystack"||existing.kind!==parsed.kind||existing.amountKobo!==transaction.amount))return false;
   if(!["APPROVED","DEPOSIT_PAID"].includes(booking.status))return false;
   const payments=await tx.payment.findMany({where:{bookingId:booking.id,verifiedAt:{not:null}},select:{amountKobo:true,kind:true}});
   const paid=payments.reduce((sum,p)=>sum+p.amountKobo,0);
   const hasDeposit=payments.some(p=>p.kind==="deposit");
   if(parsed.kind==="deposit"&&(booking.status!=="APPROVED"||hasDeposit))return false;
   const expected=parsed.kind==="deposit"?Math.round(booking.totalKobo*0.3):booking.totalKobo-paid;
   if(!Number.isSafeInteger(expected)||expected<=0||transaction.amount!==expected)return false;
   if(existing)await tx.payment.update({where:{providerRef:reference},data:{verifiedAt:new Date()}});
   else await tx.payment.create({data:{bookingId:booking.id,provider:"paystack",providerRef:reference,amountKobo:transaction.amount,kind:parsed.kind,verifiedAt:new Date()}});
   const newTotal=paid+transaction.amount;
   await tx.booking.update({where:{id:booking.id},data:{status:newTotal>=booking.totalKobo?"PAID":"DEPOSIT_PAID"}});
   return true;
  },{isolationLevel:"Serializable"});
 }catch(error){
  const code=(error as {code?:string})?.code;
  if(code==="P2002"||code==="P2034"){
   const existing=await db.payment.findUnique({where:{providerRef:reference}});
   return !!existing?.verifiedAt&&existing.amountKobo===transaction.amount;
  }
  throw error;
 }
}

export const validPaystackSignature=(raw:string,sig:string|null)=>{
 if(!sig||!process.env.PAYSTACK_SECRET_KEY)return false;
 const expected=createHmac("sha512",process.env.PAYSTACK_SECRET_KEY).update(raw).digest("hex");
 const supplied=Buffer.from(sig,"utf8"),calculated=Buffer.from(expected,"utf8");
 return supplied.length===calculated.length&&timingSafeEqual(supplied,calculated);
};
