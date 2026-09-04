import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep native / WASM PDF libs out of the bundle - load them from
  // node_modules at runtime (they're only used in Node route handlers).
  serverExternalPackages: ["mupdf", "pdf-lib"],
  images: {
    // Cover/category images are served from our own /api/media route in
    // the default (local storage) setup. When STORAGE_DRIVER=s3 with a
    // CDN base URL, allow those hosts too.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
