import type { NextConfig } from "next";

const basePath = process.env.BASE_PATH ?? "";
if (basePath && !/^\/[\w.-]+(?:\/[\w.-]+)*$/.test(basePath)) {
  throw new Error("BASE_PATH must start with a slash and have no trailing slash.");
}

const config: NextConfig = {
  agentRules: false,
  devIndicators: false,
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default config;
