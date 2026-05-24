import type { NextConfig } from "next";

// Su Cloudflare Pages CI viene impostato CF_PAGES=1 automaticamente.
// OpenNext richiede output non impostato (usa standalone internamente).
// Firebase Hosting richiede output: 'export' per generare file statici in out/.
const isCloudflare = !!process.env.CF_PAGES

const nextConfig: NextConfig = {
  ...(isCloudflare ? {} : { output: 'export' }),
  trailingSlash: true,
};

export default nextConfig;
