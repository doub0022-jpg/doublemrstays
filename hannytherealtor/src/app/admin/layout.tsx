import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const { data: membership } = await supabase
    .from("admin_memberships")
    .select("role,active")
    .eq("user_id", user.id)
    .eq("active", true)
    .eq("role", "owner")
    .maybeSingle();

  if (!membership) redirect("/?error=admin-only");
  const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance?.currentLevel !== "aal2") redirect("/auth/mfa?next=/admin");

  return <>{children}</>;
}
