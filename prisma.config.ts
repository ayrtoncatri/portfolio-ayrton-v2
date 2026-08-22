import path from 'node:path';
import { defineConfig, env } from 'prisma/config';

/**
 * Configuracion del CLI de Prisma 7.
 *
 * Prisma 7 ya no carga `.env` de forma implicita: hay que hacerlo aqui.
 * Se usa `process.loadEnvFile` (nativo en Node >= 20.12) para no arrastrar dotenv.
 * Si el archivo no existe se sigue adelante: en CI y en Vercel las variables
 * vienen del entorno, no de un archivo.
 */
function loadLocalEnvFile(): void {
  const envPath = path.join(process.cwd(), '.env');
  try {
    process.loadEnvFile(envPath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return;
    throw new Error(
      `No se pudo leer el archivo .env en ${envPath}: ${(error as Error).message}`
    );
  }
}

loadLocalEnvFile();

export default defineConfig({
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    path: path.join('prisma', 'migrations'),
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
