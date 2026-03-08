import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  distDir: 'out',
  trailingSlash: true, // Recommended for Electron static serving
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
