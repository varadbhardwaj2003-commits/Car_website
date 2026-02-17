import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  // Optional: Disable image optimization if you plan to use next/image in the future with static export
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
