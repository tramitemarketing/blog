import type { NextConfig } from "next";

// NEXT_OUTPUT=export viene impostato solo in .env.local (per Firebase Hosting).
// Su Cloudflare Pages CI il file .env.local non esiste → nessun output → OpenNext funziona.
const nextConfig: NextConfig = {
  ...(process.env.NEXT_OUTPUT === 'export' ? { output: 'export' } : {}),
  trailingSlash: true,
};

export default nextConfig;
