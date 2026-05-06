import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-de89dbe7f03d494ba50977abf43dbda9.r2.dev",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
