import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ThreeArrow — Agentic Commerce & AI Operations Platform",
  description:
    "End-to-end AI agents for Order-to-Cash automation, Q-Commerce OOS Ad Guard, Marketplace Scraping, and Human-in-the-Loop Governance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#070b14] text-slate-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
