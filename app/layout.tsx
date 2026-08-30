import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Great_Vibes, Plus_Jakarta_Sans } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: true,
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: true,
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: { default: "Fashionista", template: "%s · Fashionista" },
  description: "Run your fashion business without the paperwork.",
  applicationName: "Fashionista",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#161210",
  viewportFit: "cover",
};

/** Provides the application document, fonts, and PWA registration shell. */
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${script.variable}`}>
      <body className={sans.className}>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
