import type { NextConfig } from "next";

// The VPS sets BACKEND_PROXY_TARGET=http://127.0.0.1:8080 in its .env. This fallback is the
// WeCure server, so set it to http://localhost:8080 for local development.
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
