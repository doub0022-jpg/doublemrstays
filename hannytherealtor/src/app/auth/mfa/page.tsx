import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import MfaSetup from "./mfa-setup";

export default async function MfaPage() {
  const supabase=await createSupabaseServerClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login?next=/admin");
  const {data:membership}=await supabase.from("admin_memberships").select("role,active").eq("user_id",user.id).eq("active",true).eq("role","owner").maybeSingle();
  if(!membership) redirect("/");
  const {data:assurance}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if(assurance?.currentLevel==="aal2") redirect("/admin");
  return <MfaSetup />;
}
