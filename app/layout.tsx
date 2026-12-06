import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Header from "@/components/Header";
import DemoBanner from "@/components/DemoBanner";
import NewsletterSignup from "@/components/NewsletterSignup";
import { SITE, waLink } from "@/lib/config";
import "./globals.css";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) } : {}),
  title: { default: "DOUBLEMRSTAYS | Stay well. Travel beautifully.", template: "%s | DOUBLEMRSTAYS" },
  description: "Discover considered luxury stays, premium mobility, private cruises and curated experiences across Nigeria and South Africa.",
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, title: "DOUBLEMRSTAYS | Stay well. Travel beautifully.", description: "Luxury stays, considered mobility and curated experiences." },
  robots: { index: process.env.NEXT_PUBLIC_DEMO_MODE === "false", follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <DemoBanner />
        <Header />
        {children}
        <footer className="bg-charcoal px-6 py-12 text-sm text-ivory/80">
          <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-6">
            <div><p className="font-serif text-lg tracking-widest text-gold">{SITE.name}</p><p className="mt-2 text-xs text-ivory/55">Stay well. Travel beautifully.</p></div>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2"><a href="/legal/terms">Terms</a><a href="/legal/privacy">Privacy</a><a href="/legal/cancellation">Cancellation</a><a href="/legal/faq">FAQ</a></nav>
            <div><p><a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a> · <a className="underline" href={waLink("Hello DOUBLEMRSTAYS")}>WhatsApp</a></p><div className="mt-7"><NewsletterSignup /></div></div>
          </div>
          <p className="mx-auto mt-8 max-w-7xl border-t border-ivory/15 pt-5 text-[10px] text-ivory/45">© {new Date().getFullYear()} DOUBLEMRSTAYS. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
