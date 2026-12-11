import type { Metadata, Viewport } from "next";
import { AiFlightDirectorDrawer } from "@/components/AiFlightDirectorDrawer";
import { CommandPalette } from "@/components/CommandPalette";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OrbitalAtmosphere } from "@/components/OrbitalAtmosphere";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { OrbitalProvider } from "@/context/OrbitalContext";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#030508" },
    { media: "(prefers-color-scheme: light)", color: "#F7F7F5" },
  ],
};

export const metadata: Metadata = {
  title: "SpaceX Orbital OS — Mission Control, Live Telemetry & Launch Intelligence",
  description:
    "Production-grade aerospace Mission Control platform with 3D orbital tracking, live launchpad GO/NO-GO weather criteria, interactive launch telemetry simulator, fleet & booster registry, and AI Flight Director.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Orbital OS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="telemetry-grid antialiased selection:bg-orange-500/30">
        <OrbitalProvider>
          <OrbitalAtmosphere />
          <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip">
            <Navbar />
            <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6 sm:px-6 lg:py-8">
              {children}
            </main>
            <Footer />
          </div>
          <CommandPalette />
          <AiFlightDirectorDrawer />
          <ServiceWorkerRegistrar />
        </OrbitalProvider>
      </body>
    </html>
  );
}
