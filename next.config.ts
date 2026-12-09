import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**.staticflickr.com" },
      { protocol: "https", hostname: "images2.imgbox.com" },
      { protocol: "https", hostname: "imgur.com" },
      { protocol: "https", hostname: "i.imgur.com" },
      { protocol: "https", hostname: "thespacedevs-prod.nyc3.digitaloceanspaces.com" },
    ],
  },
};

export default nextConfig;
