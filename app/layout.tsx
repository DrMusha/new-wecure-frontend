import { Suspense } from "react";
import { NavigationManager } from "@/components/navigation/navigation-manager";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSiteUrl, site } from "@/lib/site";
import "./globals.css";

const geist = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "WeCure Pharmacy | Order genuine medicines online in Zambia",
    template: "%s | WeCure Pharmacy",
  },
  description: site.description,
  applicationName: site.name,
  keywords: ["online pharmacy Zambia", "buy medicine online Lusaka", "WeCure Pharmacy", "pharmacy delivery Zambia", "pharmacy delivery Lusaka", "prescription upload"],
  icons: { icon: "/assets/wecure-icon.png", apple: "/assets/wecure-icon.png" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_ZM",
    title: "WeCure Pharmacy | Order genuine medicines online in Zambia",
    description: site.description,
    images: [{ url: "/assets/og-image.jpg", width: 1200, height: 630, alt: "WeCure Pharmacy" }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#0a73ab",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <Suspense fallback={null}>
          <NavigationManager />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
