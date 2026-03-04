import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AgentGift — Gift a Personal AI Agent",
  description: "Gift your friends a personal AI agent. They claim it, pick a persona, and it's ready in 2 minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#fafafa] text-[#111] antialiased`}>
        {children}
      </body>
    </html>
  );
}
