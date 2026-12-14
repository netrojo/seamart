import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Prisma's client engine external to the Turbopack bundle so the
  // generated client is resolved at runtime from node_modules.
  serverExternalPackages: ["@prisma/client", "prisma"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;