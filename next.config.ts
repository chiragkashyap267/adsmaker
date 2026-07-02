import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow images from HeyGen and Cloudflare R2
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.r2.dev" },
      { protocol: "https", hostname: "files.heygen.ai" },
      { protocol: "https", hostname: "resource.heygen.ai" },
    ],
  },
  // Increase body size limit for webhook payloads (video metadata can be large)
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
