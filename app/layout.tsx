import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { splashScreens } from "@/lib/splash-screens";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "MediPass — Passaporte Clínico & Gestão de Saúde",
  description: "Cartão de emergência, medicação e arquivo clínico.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "MediPass", statusBarStyle: "black-translucent", startupImage: splashScreens },
  // Compatibilidade com versões de iOS que usam a etiqueta antiga
  other: { "apple-mobile-web-app-capable": "yes" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0f172a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" className={inter.variable}>
      <body className="text-slate-800 antialiased">{children}</body>
    </html>
  );
}
