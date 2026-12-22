import type { NextConfig } from "next";
import movedMedia from "./src/lib/moved-media.json";

const nextConfig: NextConfig = {
  // One id per deploy (Vercel sets it at build). A tab still open on an older
  // deploy then reloads on its next click instead of asking for code the new
  // deploy no longer has, which showed the error screen until a refresh.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID || undefined,
  // The same id built into the page's code, for DeployWatch (Next removes
  // its own marker from the page as it starts).
  env: { NEXT_PUBLIC_DEPLOYMENT_ID: process.env.VERCEL_DEPLOYMENT_ID ?? "" },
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
      // Project films moved into a folder per project for the CMS; a page
      // still open from before then finds them.
      ...movedMedia.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        // Browsers keep /media for a year and never ask again: a changed file
        // must get a new name, or visitors who have the old one keep seeing it.
        // Keep the old name too, so pages still open from before a deploy load.
        // The CMS's project files (/media/projects) are left out: replacing a
        // film there keeps its name, so browsers must check for a new one.
        source: "/media/:path((?!projects/).*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
