import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  // Configurações de compilação
  compiler: {
    // Remove console.log em produção (opcional)
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
};

export default nextConfig;
