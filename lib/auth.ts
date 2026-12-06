import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";
import { db } from "./db";
export type AdminRole = "owner" | "manager" | "concierge" | "editor";
const ACCESS: Record<AdminRole,string[]> = {owner:["overview","listings","availability","bookings","concierge","guides","settings","audit"],manager:["overview","listings","availability","bookings","concierge","guides","settings","audit"],concierge:["overview","bookings","concierge"],editor:["overview","guides"]};
export async function getCustomer(){const {data:{user}}=await(await supabaseServer()).auth.getUser();if(!user)return null;return db.customer.upsert({where:{authId:user.id},update:{},create:{authId:user.id,email:user.email!,name:(user.user_metadata?.name as string)??user.email!}});}
export async function getAdminContext(){const {data:{user}}=await(await supabaseServer()).auth.getUser();if(!user)return null;const membership=await db.adminMembership.findUnique({where:{authUserId:user.id}});if(!membership||!membership.active)return null;return{user,membership};}
export async function requireRole(...roles:AdminRole[]){const context=await getAdminContext();if(!context)redirect("/login");if(roles.length&&!roles.includes(context.membership.role as AdminRole))redirect("/admin");return context;}
export async function requireAdmin(){return requireRole("owner","manager","concierge","editor");}
export async function requireModule(module:string){const context=await requireAdmin();if(!(ACCESS[context.membership.role as AdminRole]??[]).includes(module))redirect("/admin");return context;}
