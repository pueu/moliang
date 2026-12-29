import type { NextConfig } from "next";
const basePath = process.env.GITHUB_PAGES_BASE_PATH || '';
const nextConfig: NextConfig = {
  output: "export",
  outputFileTracingRoot: process.cwd(),
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: true },
};
export default nextConfig;
