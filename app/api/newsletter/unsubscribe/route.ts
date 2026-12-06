import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export async function POST(req:Request){
 const body=await req.json().catch(()=>null);
 const token=typeof body?.token==="string"?body.token:"";
 if(token.length<20 || token.length>100)return NextResponse.json({error:"Invalid unsubscribe link"},{status:400});
 const result=await db.newsletterSubscription.updateMany({where:{unsubscribeToken:token,unsubscribedAt:null},data:{unsubscribedAt:new Date()}});
 return NextResponse.json({ok:true,updated:result.count>0});
}
