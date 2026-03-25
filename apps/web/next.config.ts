import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Turbopack in this monorepo infers project dir as apps/web/app; use webpack for dev (next dev --webpack)
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Keep webpack config for server-side only
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        nodemailer: false,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        os: false,
      };
    }
    return config;
  },
};

export default nextConfig;
