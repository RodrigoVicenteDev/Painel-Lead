import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // a importacao envia a planilha .xlsx por server action
    serverActions: { bodySizeLimit: "10mb" },
  },
};

export default nextConfig;
