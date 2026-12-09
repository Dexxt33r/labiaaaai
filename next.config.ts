import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  outputFileTracingIncludes: {
    "/api/download/[token]": ["./private-products/Codigo-da-Labia-Pacote-Cliente.zip"],
  },
};

export default nextConfig;
