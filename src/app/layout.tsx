import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotocraftProvider } from "@/lib/store";
import { PwaManager } from "@/components/PwaManager";
import { PageBackdropOrnaments } from "@/components/PageBackdropOrnaments";
import { FloatingContactWidget } from "@/components/FloatingContactWidget";
import { InteractiveMotionEnhancer } from "@/components/InteractiveMotionEnhancer";

export const metadata: Metadata = {
  title: "Jati Motor Atelier — Premium Motorcycle Workshop & Detailing Studio",
  description:
    "Jati Motor Atelier — Ekosistem bengkel spesialis motor premium untuk Ducati, BMW Motorrad, Kawasaki, dan Aprilia.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Jati Motor Atelier",
  },
};

export const viewport: Viewport = {
  themeColor: "#101216",
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('motocraft_theme');
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  } catch(e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans min-h-screen antialiased">
        <a
          href="#main-content"
          className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-bronze focus:text-obsidian focus:font-bold"
        >
          Lewati ke konten utama
        </a>
        <MotocraftProvider>
          <InteractiveMotionEnhancer />
          <PageBackdropOrnaments />
          <div className="relative z-10 min-h-screen">
            <PwaManager />
            {children}
          </div>
          <FloatingContactWidget />
        </MotocraftProvider>
      </body>
    </html>
  );
}
