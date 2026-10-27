import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/citizen", destination: "/home", permanent: false },
      { source: "/citizen/:path*", destination: "/home", permanent: false },
    ];
  },
};

export default nextConfig;
