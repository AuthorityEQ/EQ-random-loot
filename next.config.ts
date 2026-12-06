import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.discordapp.com", pathname: "/avatars/**" },
      { protocol: "https", hostname: "cdn.discordapp.com", pathname: "/embed/avatars/**" },
    ],
  },
  outputFileTracingRoot: path.resolve(__dirname),
  // Turbopack hangs compiling routes that import large JSON files
  // (item-details.json is 1.15 MB, classic-group-named.json + 2 expansions ~175 KB).
  // Use webpack until Next 16.x turbopack handles this case.
};

export default nextConfig;
