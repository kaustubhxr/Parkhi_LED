import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { COMPANY_INFO } from "@/lib/company";
import { MotionProvider } from "@/components/motion/MotionProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = COMPANY_INFO.siteUrl.startsWith("http")
  ? COMPANY_INFO.siteUrl
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Parkhi LED | Manufacturer & Supplier of LED Lighting Solutions",
    template: "%s | Parkhi LED",
  },
  description:
    "Parkhi LED manufactures and supplies reliable LED tubelights, LED bulbs, concealed lights, panel lights, surface lights, and downlights for residential, commercial, and industrial applications.",
  keywords: [
    "Parkhi LED",
    "LED lighting manufacturer",
    "LED tubelights",
    "LED bulbs",
    "concealed LED lights",
    "LED panel lights",
    "surface LED lights",
    "LED downlights",
    "commercial LED lighting",
    "industrial LED lighting",
  ],
  openGraph: {
    type: "website",
    siteName: "Parkhi LED",
    title: "Parkhi LED | Manufacturer & Supplier of LED Lighting Solutions",
    description:
      "Reliable LED lighting products engineered for residential, commercial, and industrial applications.",
    images: [
      {
        url: "/images/hero-architectural-lighting.jpg",
        width: 1200,
        height: 675,
        alt: "Parkhi LED architectural lighting installation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Parkhi LED | LED Lighting Manufacturer",
    description:
      "LED Tubelights, Bulbs, Concealed Lights, Panel Lights, Surface Lights & Downlights.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-ink">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
