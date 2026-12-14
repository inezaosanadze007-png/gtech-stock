import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Every page is behind the shared login and reads auth cookies per
  // request, so there is nothing to statically prerender here.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
