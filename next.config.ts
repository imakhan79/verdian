import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Pin the workspace root so a stray lockfile in a parent directory isn't picked up.
  turbopack: { root: __dirname },
};

export default nextConfig;
