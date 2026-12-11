import type { Metadata } from "next";
import { Kalam } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

/* The handwriting of the red pen that marks the AI's replies in Ask. Next.js fetches it when the app is
   built and serves it from the app itself, so students' browsers ask Google for nothing. */
const hand = Kalam({ weight: ["400", "700"], subsets: ["latin"], variable: "--hand", display: "swap" });

export const metadata: Metadata = {
  title: "Ask, Review, Own: practice",
  description: "Three short activities for the lecture: ask, review, own.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={hand.variable}>
      <body>{children}</body>
    </html>
  );
}
