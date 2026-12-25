import type { NextConfig } from "next";

import { securityHeaders } from "./lib/security-headers";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    serverActions: {
      // Verification evidence is uploaded through a Server Action. The file
      // limit is 5 MB (lib/verification/claim.ts); this leaves room for the
      // form fields and multipart overhead.
      bodySizeLimit: "6mb",
    },
  },
  async headers() {
    // Files under public/ are otherwise asked for again on every visit, and the image
    // optimiser passes the same header on. Replacing one means up to a day of the old one.
    const aDay = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/brand/:path*", headers: aDay },
      { source: "/icons/:path*", headers: aDay },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
