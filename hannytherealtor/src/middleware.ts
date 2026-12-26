import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.redirect(new URL("/login?error=auth-not-configured", request.url));

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login?next=/admin", request.url));

  const { data: membership, error } = await supabase
    .from("admin_memberships")
    .select("role,active")
    .eq("user_id", user.id)
    .eq("active", true)
    .eq("role", "owner")
    .maybeSingle();

  if (error || !membership) return NextResponse.redirect(new URL("/?error=admin-only", request.url));

  const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance?.currentLevel !== "aal2") {
    return NextResponse.redirect(new URL("/auth/mfa?next=/admin", request.url));
  }
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
