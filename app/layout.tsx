import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import Header from "@/components/Header";
import DemoBanner from "@/components/DemoBanner";
import CookieNotice from "@/components/CookieNotice";
import { SITE, waLink } from "@/lib/config";
import "./globals.css";
const baseUrl=(process.env.NEXT_PUBLIC_APP_URL||process.env.NEXT_PUBLIC_SITE_URL||"https://doublemrstays.vercel.app").replace(/\/$/,"");
const instrumentSerif=Instrument_Serif({weight:"400",style:["normal","italic"],subsets:["latin"],variable:"--font-instrument-serif",display:"swap"});
const manrope=Manrope({subsets:["latin"],variable:"--font-manrope",display:"swap"});
export const metadata:Metadata={
 metadataBase:new URL(baseUrl),
 title:{default:"DOUBLEMRSTAYS | Experience Luxury. Discover More.",template:"%s | DOUBLEMRSTAYS"},
 description:"Luxury stays, chauffeured drives, yacht days and considered experiences, arranged with care across Nigeria and South Africa.",
 applicationName:SITE.name,
 openGraph:{title:"DOUBLEMRSTAYS | Experience Luxury. Discover More.",description:"Luxury stays, chauffeured drives, yacht days and a concierge who handles the rest.",siteName:SITE.name,type:"website",url:baseUrl},
 twitter:{card:"summary_large_image",title:"DOUBLEMRSTAYS | Experience Luxury. Discover More.",description:"Luxury stays, chauffeured drives, yacht days and a concierge who handles the rest."},
};
export default function RootLayout({children}:{children:React.ReactNode}){
 const structuredData={"@context":"https://schema.org","@type":"WebSite",name:SITE.name,url:baseUrl,description:"Luxury stays, premium mobility, private cruises and curated experiences."};
 return <html lang="en" className={`${instrumentSerif.variable} ${manrope.variable}`}><body className="min-h-screen bg-pearl font-sans text-ink antialiased"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/><DemoBanner/><Header/>{children}<CookieNotice/><footer className="bg-ink px-6 py-12 text-sm text-pearl/80"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-6"><p className="font-display text-lg tracking-widest text-afterglow">{SITE.name}</p><p><a href="/legal/terms">Terms</a>{" · "}<a href="/legal/privacy">Privacy</a>{" · "}<a href="/legal/cancellation">Cancellation</a>{" · "}<a href="/legal/cookies">Cookies</a>{" · "}<a href="/legal/faq">FAQ</a></p><p><a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>{" · "}<a className="underline" href={waLink("Hello DOUBLEMRSTAYS")}>WhatsApp</a></p></div></footer></body></html>;
}