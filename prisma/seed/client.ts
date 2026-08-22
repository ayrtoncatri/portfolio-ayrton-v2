import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

/**
 * Cliente de Prisma para scripts de linea de comandos (seed, create-admin).
 *
 * No reutiliza `src/lib/db.ts` a proposito: aquel es el singleton del servidor
 * de Next (con cache en `globalThis` para el hot reload). Un script quiere lo
 * contrario: una conexion propia que se cierra al terminar.
 */

/** Prisma 7 ya no carga `.env` de forma implicita. Se hace aqui, como en `prisma.config.ts`. */
export function cargarEnv(): void {
  const rutaEnv = path.join(process.cwd(), '.env');

  try {
    process.loadEnvFile(rutaEnv);
  } catch (error) {
    const codigo = (error as NodeJS.ErrnoException).code;
    if (codigo === 'ENOENT') {
      // En CI las variables llegan del entorno, no de un archivo. No es un error.
      return;
    }
    throw new Error(`No se pudo leer ${rutaEnv}: ${(error as Error).message}`);
  }
}

export function crearCliente(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      'Falta DATABASE_URL. Copia .env.example a .env y completa la cadena de conexion ' +
        'antes de ejecutar este script.'
    );
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    log: ['error'],
  });
}
