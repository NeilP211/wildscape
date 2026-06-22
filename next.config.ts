import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // better-sqlite3 is a native module: keep it out of the bundler so the
  // server cache loads correctly in route handlers.
  serverExternalPackages: ["better-sqlite3"],
  images: {
    // Optimizer-allowed hosts for catalog/NPS imagery. Arbitrary publisher
    // images (Wikimedia / iNaturalist / GBIF media in gallery + wildlife) are
    // rendered with `unoptimized` via <SmartImage>, which bypasses this check.
    remotePatterns: [
      { protocol: "https", hostname: "**.nps.gov" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "**.inaturalist.org" },
      { protocol: "https", hostname: "inaturalist-open-data.s3.amazonaws.com" },
      { protocol: "https", hostname: "static.inaturalist.org" },
    ],
  },
};

export default nextConfig;
