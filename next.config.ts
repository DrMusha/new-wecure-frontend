import type { NextConfig } from "next";

// Vercel should set BACKEND_PROXY_TARGET explicitly. This fallback matches the
// current WeCure backend server so local and preview builds do not use the old host.
const backendBaseUrl = process.env.BACKEND_PROXY_TARGET || "http://144.91.114.173";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/backend/:path*",
        destination: `${backendBaseUrl}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
