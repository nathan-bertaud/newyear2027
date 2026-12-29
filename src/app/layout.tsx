import type { Metadata, Viewport } from "next";
import { Italiana, Jost } from "next/font/google";
import { EVENT } from "@/data/ceremony";
import "./globals.css";

const display = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Jost({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: EVENT.title,
  description: "Votez depuis votre téléphone, le gagnant s'affiche sur le grand écran.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#0d0506" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
