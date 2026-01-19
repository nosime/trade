import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Crypto Backtest Platform",
  description: "Dark-themed cryptocurrency trading analysis platform for backtesting RSI-WMA-EMA multi-step signals",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <div className="min-h-screen bg-[#0a0a0a]">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
