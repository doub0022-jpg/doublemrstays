import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{
 const demo=process.env.NEXT_PUBLIC_DEMO_MODE!=="false";
 const base=process.env.NEXT_PUBLIC_SITE_URL;
 const sitemap=!demo&&base?new URL("/sitemap.xml",base).toString():undefined;
 return {
  rules:demo?{userAgent:"*",disallow:"/"}:{userAgent:"*",allow:"/",disallow:["/admin","/account","/api","/wishlist","/compare","/plan","/payment","/newsletter/unsubscribe"]},
  ...(sitemap?{sitemap}:{})
 };
}
