import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // PDF fonts are read from disk at runtime (src/lib/pdf/fonts.ts): ship them with the PDF route.
  outputFileTracingIncludes: {
    "/api/admin/orders/[id]/pdf": ["./node_modules/@fontsource/noto-sans*/files/*-{400,700}-normal.woff"],
  },
  partialPrefetching: true,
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
