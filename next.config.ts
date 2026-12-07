import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Two root layouts (global at /, North America at /na), so unmatched URLs need a global 404.
  experimental: { globalNotFound: true },
  images: {
    formats: ["image/avif", "image/webp"],
    // 90 is used for the Company page photo gallery, where detail matters.
    qualities: [75, 90],
  },
  // The North America edition moved from /ca to /na: old links still land.
  async redirects() {
    return [
      { source: "/ca", destination: "/na", permanent: true },
      { source: "/ca/:path*", destination: "/na/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
