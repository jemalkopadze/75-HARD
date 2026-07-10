import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gdagiszjrwenylfcjbqo.supabase.co",
        pathname: "/storage/v1/object/sign/progress-photos/**",
      },
      {
        protocol: "https",
        hostname: "gdagiszjrwenylfcjbqo.supabase.co",
        pathname: "/storage/v1/object/sign/avatars/**",
      },
    ],
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
