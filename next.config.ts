import type { NextConfig } from "next";

const backendUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const nextConfig: NextConfig = {
  // Proxy /api/backend/* → backend (avoids CORS issues from the browser)
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: `${backendUrl}/:path*`,
      },
    ];
  },

  images: {
    remotePatterns: [
      // Allow images served from HuggingFace Spaces
      { protocol: "https", hostname: "*.hf.space" },
      // Leaflet CDN marker icons
      { protocol: "https", hostname: "unpkg.com" },
    ],
  },
};

export default nextConfig;
