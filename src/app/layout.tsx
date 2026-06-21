import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({
  src: "../fonts/SpaceGrotesk.ttf",
  variable: "--font-display",
  weight: "400 700",
  display: "swap",
});

const mono = localFont({
  src: "../fonts/JetBrainsMono.ttf",
  variable: "--font-mono",
  weight: "400 600",
  display: "swap",
});

const body = localFont({
  src: "../fonts/Inter.ttf",
  variable: "--font-body",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mentrax AI — Textbooks, rendered into motion",
  description:
    "Mentrax AI turns any textbook chapter into a narrated Manim animation, and runs voice-native mock interviews. Built by Virat — FastAPI, Celery, Redis streams, Gemini, Manim.",
  metadataBase: new URL("https://mentrax.vercel.app"),
  openGraph: {
    title: "Mentrax AI — Textbooks, rendered into motion",
    description:
      "An AI teaching engine that converts chapters into animated, narrated lectures, plus a voice-native AI mock interviewer.",
    type: "website",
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
      className={`${display.variable} ${mono.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0D10] text-[#F3F1EC]">
        {children}
      </body>
    </html>
  );
}
