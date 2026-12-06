import {createHash} from "crypto";
import {db} from "@/lib/db";

type LimitResult={allowed:boolean;retryAfter:number;unavailable?:boolean};
export async function enforceRateLimit(req:Request,scope:string,limit:number,windowSeconds=600):Promise<LimitResult>{
 const ip=req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()||"unknown";
 const identity=createHash("sha256").update((process.env.RATE_LIMIT_SALT||process.env.NEXT_PUBLIC_APP_URL||"doublemrstays")+"
"+ip).digest("hex");
 const key=scope+":"+identity;
 const windowMs=windowSeconds*1000;
 const bucketStart=new Date(Math.floor(Date.now()/windowMs)*windowMs);
 try{
  const rows=await db.$queryRaw<Array<{count:number}>>`INSERT INTO public.api_rate_limits ("key",bucket_start,count)
   VALUES (${key},${bucketStart},1)
   ON CONFLICT ("key",bucket_start) DO UPDATE SET count=public.api_rate_limits.count+1
   RETURNING count`;
  const count=Number(rows[0]?.count||0);
  return {allowed:count<=limit,retryAfter:Math.max(1,Math.ceil((bucketStart.getTime()+windowMs-Date.now())/1000))};
 }catch{return {allowed:false,retryAfter:windowSeconds,unavailable:true};}
}

export function sameOriginPost(req:Request):boolean{
 const origin=req.headers.get("origin");
 if(origin){try{return new URL(origin).origin===new URL(req.url).origin;}catch{return false;}}
 return req.headers.get("sec-fetch-site")!=="cross-site";
}

export function rateLimitResponse(result:LimitResult){
 return Response.json({error:result.unavailable?"Service temporarily unavailable. Please try again.":"Too many requests. Please try again shortly."},{status:result.unavailable?503:429,headers:{"Retry-After":String(result.retryAfter)}});
}
