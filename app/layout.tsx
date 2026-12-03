import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Header from "@/components/Header";
import DemoBanner from "@/components/DemoBanner";
import { SITE, waLink } from "@/lib/config";
import "./globals.css";
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
export const metadata: Metadata = { title: "DOUBLEMRSTAYS | Stay well. Travel beautifully.", description: "Luxury stays, premium cars, cruises and concierge services across Nigeria and South Africa." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}><body>
      <DemoBanner /><Header />{children}
      <footer className="bg-charcoal px-6 py-12 text-sm text-ivory/80"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-6">
        <p className="font-serif text-lg tracking-widest text-gold">{SITE.name}</p>
        <p><a href="/legal/terms">Terms</a> · <a href="/legal/privacy">Privacy</a> · <a href="/legal/cancellation">Cancellation</a> · <a href="/legal/faq">FAQ</a></p>
        <p><a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a> · <a className="underline" href={waLink("Hello DOUBLEMRSTAYS")}>WhatsApp</a></p>
      </div></footer>
    </body></html>
  );
}
