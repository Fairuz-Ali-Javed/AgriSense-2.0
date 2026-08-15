import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0d1210",
};

export const metadata: Metadata = {
  title: "Soil Health Detail — Smart Farming, Healthy Soil",
  description:
    "Real-time soil health monitoring powered by IoT sensors. Get instant crop recommendations, health scores, and actionable farming advice.",
  keywords: [
    "soil health",
    "IoT sensors",
    "smart farming",
    "crop recommendations",
    "agriculture",
    "soil analysis",
  ],
  authors: [{ name: "Soil Health Detail" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Soil Health",
  },
  openGraph: {
    title: "Soil Health Detail — Smart Farming, Healthy Soil",
    description:
      "Real-time soil health monitoring powered by IoT sensors. Get instant crop recommendations and actionable advice.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={`${inter.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
