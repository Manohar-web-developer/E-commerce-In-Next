// Admin backend the website talks to (see .env.local)
const BACKEND_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:4000"
).replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Next 16 blocks images from localhost by default — allow it only while developing
    // against the local backend (http://localhost:4000)
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    remotePatterns: [
      // Admin backend uploads (local + Render)
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "manohar-custome-api.onrender.com",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "livingshapes.in",
        pathname: "/cdn/**",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      // Browser calls /api/store/* on the website itself; Next forwards them to the backend.
      // Avoids cross-origin / ad-blocker problems between localhost:3000 and localhost:4000.
      {
        source: "/api/store/:path*",
        destination: `${BACKEND_URL}/api/store/:path*`,
      },
      {
        source: "/collections/:slug*",
        destination: "/shop/:slug*",
      },
      {
        source: "/collection/:slug*",
        destination: "/shop/:slug*",
      },
    ];
  },
};

export default nextConfig;
