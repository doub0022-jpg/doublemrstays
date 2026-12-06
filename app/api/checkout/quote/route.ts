import { NextResponse } from "next/server";
import { quoteListing } from "@/lib/pricing";
export async function POST(req:Request){
 const b=await req.json().catch(()=>null);const start=new Date(b?.start),end=new Date(b?.end);
 if(!b?.listingId||!Number.isFinite(+start)||!Number.isFinite(+end)||end<=start)return NextResponse.json({error:"Choose valid dates."},{status:400});
 try{const {listing,quote}=await quoteListing(b.listingId,start,end,Array.isArray(b.addOns)?b.addOns:[]);return NextResponse.json({listing:{id:listing.id,title:listing.title,location:listing.title},quote});}
 catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to price this booking."},{status:400});}
}
