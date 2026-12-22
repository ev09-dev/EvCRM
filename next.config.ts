import type { NextConfig } from "next";

// OpenNext Cloudflare adapter — enabled only when the package is installed
// (requires next >= 16.5.2). Sandbox build (next 16.4.6) skips it gracefully.
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { initOpenNextCloudflareForDev } = require("@opennextjs/cloudflare");
  initOpenNextCloudflareForDev();
} catch {
  // Not installed / peer mismatch — plain Next.js build (Postgres fallback)
}

const nextConfig: NextConfig = {};

export default nextConfig;
