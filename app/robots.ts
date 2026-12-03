import type { MetadataRoute } from "next";
// Blocks indexing while in demo mode so sample listings never appear in search results.
export default function robots(): MetadataRoute.Robots {
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  return { rules: demo ? { userAgent: "*", disallow: "/" } : { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api"] } };
}
