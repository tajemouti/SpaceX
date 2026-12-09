import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Orbitron, Space_Grotesk } from "next/font/google";
import { AiFlightDirectorDrawer } from "@/components/AiFlightDirectorDrawer";
import { CommandPalette } from "@/components/CommandPalette";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OrbitalAtmosphere } from "@/components/OrbitalAtmosphere";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { OrbitalProvider } from "@/context/OrbitalContext";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-orbitron",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${orbitron.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="telemetry-grid antialiased selection:bg-orange-500/30">
        <OrbitalProvider>
          <OrbitalAtmosphere />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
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
