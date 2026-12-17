import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      // Permite carregar imagens até 5 MB nos formulários do backoffice
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;

// Dá acesso às bindings da Cloudflare (D1, R2) durante o `next dev`
initOpenNextCloudflareForDev();
