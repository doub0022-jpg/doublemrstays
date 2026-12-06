import type { MetadataRoute } from "next";
export default function robots():MetadataRoute.Robots{
 const base=(process.env.NEXT_PUBLIC_APP_URL||process.env.NEXT_PUBLIC_SITE_URL||"https://doublemrstays.vercel.app").replace(/\/$/,"");
 const demo=process.env.NEXT_PUBLIC_DEMO_MODE!=="false"||process.env.VERCEL_ENV!=="production";
 return {rules:demo?[{userAgent:"*",disallow:"/"}]:[{userAgent:"*",allow:"/",disallow:["/admin/","/account/","/api/","/checkout/","/login","/sign-in"]}],sitemap:`${base}/sitemap.xml`,host:base};
}