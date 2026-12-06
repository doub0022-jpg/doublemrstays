import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { newReference } from "@/lib/booking-reference";
export { newReference };
export async function createBookingHold(input:{listingId:string;start:Date;end:Date;guests:number;guestName:string;guestEmail:string;guestPhone:string;customerId?:string|null;quote:unknown;totalKobo:number;policy:"flexible"|"moderate"|"strict"}){
 const expiresAt=new Date(Date.now()+15*60*1000);
 return db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${input.listingId}))`;
  await tx.booking.updateMany({where:{listingId:input.listingId,status:"HELD",holdExpiresAt:{lte:new Date()}},data:{status:"CANCELLED",holdExpiresAt:null}});
  const blocked=await tx.availabilityBlock.count({where:{listingId:input.listingId,start:{lt:input.end},end:{gt:input.start}}});
  if(blocked)throw new Error("DATES_UNAVAILABLE");
  const pending=await tx.booking.create({data:{reference:newReference(),status:"PENDING",customerId:input.customerId??null,guestName:input.guestName,guestEmail:input.guestEmail,guestPhone:input.guestPhone,listingId:input.listingId,start:input.start,end:input.end,guests:input.guests,totalKobo:input.totalKobo,quote:input.quote as Prisma.InputJsonValue,policy:input.policy,holdExpiresAt:expiresAt}});
  return tx.booking.update({where:{id:pending.id},data:{status:"HELD"}});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
}

const HOLDING = ["HELD","PAID","CONFIRMED","DEPOSIT_PAID","APPROVED"] as const;
export async function isAvailable(listingId:string,start:Date,end:Date){
 const [blocks,bookings]=await Promise.all([
  db.availabilityBlock.count({where:{listingId,start:{lt:end},end:{gt:start}}}),
  db.booking.count({where:{listingId,status:{in:[...HOLDING]},start:{lt:end},end:{gt:start},OR:[{status:{not:"HELD"}},{holdExpiresAt:{gt:new Date()}}]}})
 ]);
 return blocks+bookings===0;
}
