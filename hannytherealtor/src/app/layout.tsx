import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "hannytherealtor | Find your Lagos stay",
  description: "Find beautiful shortlets, apartments, cars, boat cruises and experiences across Lagos, Nigeria.",
  metadataBase: new URL("https://hannytherealtor.vercel.app"),
  openGraph: {
    title: "hannytherealtor",
    description: "Your Lagos. Your stay. Your way.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}