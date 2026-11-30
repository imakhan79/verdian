import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Dev only: let the dev server serve its scripts to pages opened at 127.0.0.1.
  allowedDevOrigins: ["127.0.0.1"],
  // Pin the workspace root so a stray lockfile in a parent directory isn't picked up.
  turbopack: { root: __dirname },
};

export default nextConfig;
