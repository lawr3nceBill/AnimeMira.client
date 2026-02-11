import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: "/va/script.js",
        destination: "https://va.vercel-scripts.com/v1/script.debug.js",
      },
      {
        source: "/va/event",
        destination: "https://va.vercel-scripts.com/api/vitals",
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.noitatnemucod.net',
      },
      {
        protocol: 'https',
        hostname: '**', // Allow any other HTTPS images
      },
    ],
  },
};

export default nextConfig;


