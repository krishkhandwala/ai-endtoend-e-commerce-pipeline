import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "ThreeArrow — Autonomous Commerce Operations OS",
  description:
    "AI agents that run Order-to-Cash, Q-Commerce OOS Ad Guard, and ERP Reconciliation with Human-in-the-Loop control.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="font-sans bg-[#f6f5f0] text-[#111315] antialiased selection:bg-[#111315] selection:text-white">
        {children}
      </body>
    </html>
  );
}
