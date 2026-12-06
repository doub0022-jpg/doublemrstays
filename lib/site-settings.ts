import {db} from "@/lib/db";
export type PublicContactSettings={whatsapp:string;email:string;cancellationPolicy:string};
export async function getPublicContactSettings():Promise<PublicContactSettings>{
 const fallback={whatsapp:process.env.NEXT_PUBLIC_WHATSAPP_NUMBER??"",email:"doub0022@gmail.com",cancellationPolicy:""};
 try{const row=await db.siteSetting.findUnique({where:{key:"public_contact"}});const value=(row?.value??{}) as Partial<PublicContactSettings>;return{whatsapp:value.whatsapp??fallback.whatsapp,email:value.email??fallback.email,cancellationPolicy:value.cancellationPolicy??fallback.cancellationPolicy};}catch{return fallback;}
}
