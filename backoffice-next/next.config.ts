import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Removed 'output: export' to allow dynamic routes with client components
  // If you need static export, consider using catch-all routes or server components
  images: {
    unoptimized: true
  },
  // Note: Turbopack configuration handled via environment variables
  // This prevents panic errors on Windows with paths containing spaces
  
  // Exclude server-only packages from client bundling
  serverComponentsExternalPackages: ['better-sqlite3'],
  
  // Exclude native modules from client-side bundling
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Exclude better-sqlite3 from client bundle (server-only)
      config.resolve.fallback = {
        ...config.resolve.fallback,
        'better-sqlite3': false,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;
