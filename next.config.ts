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
  // Addresses from the old site, so bookmarks and Google results still open.
  async redirects() {
    return [
      { source: "/product/:id", destination: "/products/:id", permanent: true },
      { source: "/products/all", destination: "/products", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      { source: "/medical-card/create", destination: "/medical-card", permanent: true },
      { source: "/logout", destination: "/account", permanent: false },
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
