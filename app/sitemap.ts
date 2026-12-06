import type { MetadataRoute } from "next";
export default function sitemap():MetadataRoute.Sitemap {
 const base=process.env.NEXT_PUBLIC_SITE_URL;
 if(!base || process.env.NEXT_PUBLIC_DEMO_MODE!=="false") return [];
 const routes=["","/stays","/mobility","/cruises","/experiences","/destinations","/about","/contact","/concierge","/vip","/lagos-edit"];
 return routes.map((route)=>({url:new URL(route,base).toString(),lastModified:new Date(),priority:route===""?1:0.7}));
}
