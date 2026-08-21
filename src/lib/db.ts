import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

/**
 * Singleton de PrismaClient (ADR-001 §10.1, riesgo R-3).
 *
 * Prisma 7 es "Rust-free": no hay motor nativo y la conexion a Postgres pasa
 * obligatoriamente por un driver adapter (`@prisma/adapter-pg` sobre `pg`).
 *
 * En desarrollo el cliente se guarda en `globalThis` para que el hot reload de
 * Next no abra una conexion nueva en cada recarga de modulo.
 */

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    // Fallo explicito y temprano: nunca una conexion silenciosa a "ninguna parte".
    throw new Error(
      'Falta la variable de entorno DATABASE_URL. Copia .env.example a .env y completala.'
    );
  }

  const adapter = new PrismaPg({ connectionString });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
