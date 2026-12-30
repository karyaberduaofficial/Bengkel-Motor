import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotocraftProvider } from "@/lib/store";
import { PwaManager } from "@/components/PwaManager";
import { PageBackdropOrnaments } from "@/components/PageBackdropOrnaments";
import { FloatingContactWidget } from "@/components/FloatingContactWidget";
import { InteractiveMotionEnhancer } from "@/components/InteractiveMotionEnhancer";

export const metadata: Metadata = {
  title: "MOTOCRAFT — Jati Motor Atelier | Premium Motorcycle Workshop",
  description:
    "Jati Motor Atelier (MOTOCRAFT) — Ekosistem bengkel spesialis motor premium untuk Ducati, BMW Motorrad, Kawasaki, dan Aprilia.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/motocraft-emblem.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MOTOCRAFT",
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
