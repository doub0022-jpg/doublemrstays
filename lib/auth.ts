import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export type AdminRole = "owner" | "manager" | "concierge" | "editor";
const ACCESS: Record<AdminRole,string[]> = {owner:["overview","listings","availability","bookings","concierge","guides","settings","audit"],manager:["overview","listings","availability","bookings","concierge","guides","settings","audit"],concierge:["overview","bookings","concierge"],editor:["overview","guides"]};
export async function getAdminContext(){const supabase=await supabaseServer();const {data:{user}}=await supabase.auth.getUser();if(!user)return null;const {data:membership,error}=await supabase.from("admin_memberships").select("role,active").eq("user_id",user.id).maybeSingle();if(error||!membership||!membership.active)return null;return {user,membership};}
export async function requireRole(...roles:AdminRole[]){const context=await getAdminContext();if(!context)redirect("/sign-in?next=/admin");if(roles.length&&!roles.includes(context.membership.role as AdminRole))redirect("/admin");return context;}
export async function requireAdmin(){return requireRole("owner","manager","concierge","editor");}
export async function requireModule(module:string){const context=await requireAdmin();if(!(ACCESS[context.membership.role as AdminRole]??[]).includes(module))redirect("/admin");return context;}