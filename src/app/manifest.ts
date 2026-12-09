import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SpaceX Orbital OS — Mission Control",
    short_name: "Orbital OS",
    description:
      "Production aerospace Mission Control platform with 3D orbital tracking, live launchpad GO/NO-GO weather criteria, interactive launch simulator, and AI Flight Director.",
    start_url: "/",
    display: "standalone",
    background_color: "#030508",
    theme_color: "#030508",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
