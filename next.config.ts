import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  async redirects() {
    return [
      {
        source: "/sales-tax-nexus/:state/",
        destination: "/sales-tax-nexus/:state",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
