import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import Header from "@/components/Header";
import DemoBanner from "@/components/DemoBanner";
import { SITE, waLink } from "@/lib/config";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DOUBLEMRSTAYS | Experience Luxury. Discover More.",
  description:
    "Luxury stays, chauffeured drives, yacht days and considered experiences, arranged with care across Nigeria and South Africa.",
  applicationName: SITE.name,
  metadataBase: new URL("https://doublemrstays.com"),
  openGraph: {
    title: "DOUBLEMRSTAYS | Experience Luxury. Discover More.",
    description:
      "Luxury stays, chauffeured drives, yacht days and a concierge who handles the rest.",
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DOUBLEMRSTAYS | Experience Luxury. Discover More.",
    description:
      "Luxury stays, chauffeured drives, yacht days and a concierge who handles the rest.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-pearl font-sans text-ink antialiased">
        <DemoBanner />
        <Header />
        {children}
        <footer className="bg-ink px-6 py-12 text-sm text-pearl/80">
          <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-6">
            <p className="font-display text-lg tracking-widest text-afterglow">
              {SITE.name}
            </p>
            <p>
              <a href="/legal/terms">Terms</a>
              {" · "}
              <a href="/legal/privacy">Privacy</a>
              {" · "}
              <a href="/legal/cancellation">Cancellation</a>
              {" · "}
              <a href="/legal/faq">FAQ</a>
            </p>
            <p>
              <a className="underline" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
              {" · "}
              <a className="underline" href={waLink("Hello DOUBLEMRSTAYS")}>
                WhatsApp
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
