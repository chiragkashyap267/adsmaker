import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AdsMaker — AI Video Ad Generator",
  description:
    "Create stunning, lip-synced AI video ads in minutes. Powered by GPT-4, ElevenLabs, and HeyGen. No camera required.",
  keywords: "AI video ads, AI avatar, lip sync, video generation, ad maker",
  openGraph: {
    title: "AdsMaker — AI Video Ad Generator",
    description: "Create stunning AI video ads in minutes. No camera required.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
