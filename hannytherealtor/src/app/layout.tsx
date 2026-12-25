import type { Metadata, Viewport } from "next";
import "./globals.css";
import LiquidGlassShell from "@/components/liquid-glass-shell";

export const metadata: Metadata = {
  title: "HANNYTHEREALTOR | Lagos stays, mobility and experiences",
  description: "Discover apartments, shortlets, cars, boat cruises, real estate and experiences across Lagos, Nigeria.",
  metadataBase: new URL("https://hannytherealtor.vercel.app"),
  openGraph: {
    title: "HANNYTHEREALTOR",
    description: "Your Lagos. Your stay. Your way.",
    type: "website"
  },
};

export const viewport: Viewport = {
  themeColor: "#0F8B8D"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <LiquidGlassShell>{children}</LiquidGlassShell>
      </body>
    </html>
  );
}
