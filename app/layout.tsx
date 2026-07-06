import type { Metadata } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import LenisProvider from "@/components/LenisProvider";
import PageTransition from "@/components/PageTransition";

const display = localFont({
  src: [
    {
      path: "../public/fonts/italian-plate/ItalianPlateNo2Extracondensed-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/italian-plate/ItalianPlateNo2Extracondensed-Regular.woff",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-display-src",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body-src",
  display: "swap",
});

export const metadata: Metadata = {
  title: "adammade — Strong Design. Built to Last.",
  description:
    "Adam Tetzlaff is a freelance product designer in Chattanooga, TN, turning complex design problems into simple and beautiful solutions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="bg-brand-bg text-brand-fg font-body antialiased">
        <LenisProvider>
          <Nav />
          <PageTransition>{children}</PageTransition>
          <Footer />
        </LenisProvider>
        <Analytics />
      </body>
    </html>
  );
}
