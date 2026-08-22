import type { NextConfig } from 'next';

/**
 * Configuracion de Next.js 16.
 *
 * Puntos sensibles (ADR-001 §2.4 y riesgos R-3 / R-5):
 * - Turbopack es el bundler por defecto. Si Prisma 7 diera problemas, la salida
 *   oficial es `pnpm build:webpack` (`next build --webpack`).
 * - `images.localPatterns` es obligatorio en Next 16 para servir imagenes locales
 *   desde `/uploads/**` (driver de storage `local`, solo en desarrollo).
 * - `images.remotePatterns` cubre los dos proveedores de produccion soportados
 *   por el adaptador de storage: Cloudinary y Vercel Blob.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Prisma 7 usa driver adapters (@prisma/adapter-pg). Marcar el paquete como
  // externo evita que el bundler intente empaquetar el cliente generado.
  serverExternalPackages: ['@prisma/client', '@prisma/adapter-pg', 'pg'],

  images: {
    localPatterns: [
      {
        pathname: '/uploads/**',
        search: '',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.public.blob.vercel-storage.com',
        pathname: '/**',
      },
    ],
  },

  // Nota: la clave `eslint` ya NO existe en next.config de Next 16 (`next lint`
  // fue eliminado). ESLint se invoca directo con `pnpm lint` y en el hook de
  // pre-commit de Husky.

  typescript: {
    // Nunca ignoramos errores de tipos: `pnpm typecheck` y el build deben fallar.
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
