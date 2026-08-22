import { createHash } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  ErrorDeConfiguracionDeStorage,
  type PutObjectInput,
  type StorageAdapter,
  type StoredObject,
} from './types';

/**
 * Driver de filesystem local (solo desarrollo).
 *
 * Escribe dentro de `STORAGE_LOCAL_DIR` (por defecto `./public/uploads`, ya
 * ignorado por git) y devuelve `${STORAGE_PUBLIC_BASE_URL}/${key}`.
 *
 * NO sirve en Vercel: el filesystem es efimero. La fabrica lo rechaza cuando
 * `NODE_ENV === 'production'` (docs/data-model.md §8).
 */
export function crearDriverLocal(): StorageAdapter {
  const directorioBase = process.env.STORAGE_LOCAL_DIR ?? './public/uploads';
  const baseUrlPublica = process.env.STORAGE_PUBLIC_BASE_URL ?? '/uploads';

  // `turbopackIgnore` evita que el analisis estatico de Next trace TODO el
  // proyecto (incluido `public/`) dentro del bundle del servidor solo por ver
  // un `path.resolve` dinamico. Es seguro: este driver es de desarrollo y la
  // fabrica lo rechaza cuando NODE_ENV=production.
  const raizAbsoluta = path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    directorioBase
  );

  /**
   * Resuelve la ruta en disco y rechaza cualquier intento de salir del
   * directorio base (`../`). Sin esto, una clave manipulada podria escribir
   * en cualquier parte del proyecto.
   */
  function rutaSegura(key: string): string {
    const limpia = key.replace(/^[/\\]+/, '');
    const destino = path.resolve(/* turbopackIgnore: true */ raizAbsoluta, limpia);
    if (destino !== raizAbsoluta && !destino.startsWith(raizAbsoluta + path.sep)) {
      throw new ErrorDeConfiguracionDeStorage(
        `Ruta de archivo inválida: "${key}" sale del directorio de subidas.`
      );
    }
    return destino;
  }

  return {
    provider: 'local',

    async put(input: PutObjectInput): Promise<StoredObject> {
      const destino = rutaSegura(input.key);
      await mkdir(path.dirname(destino), { recursive: true });
      await writeFile(destino, input.body);

      return {
        key: input.key,
        url: `${baseUrlPublica.replace(/\/+$/, '')}/${input.key.replace(/^\/+/, '')}`,
        bytes: input.body.byteLength,
        contentType: input.contentType,
        checksum: createHash('sha256').update(input.body).digest('hex'),
      };
    },

    async delete(key: string): Promise<void> {
      // `force: true` hace la operacion idempotente: borrar algo inexistente no lanza.
      await rm(rutaSegura(key), { force: true });
    },

    async exists(key: string): Promise<boolean> {
      try {
        await stat(rutaSegura(key));
        return true;
      } catch (error) {
        const codigo = (error as NodeJS.ErrnoException).code;
        if (codigo === 'ENOENT') return false;
        // Cualquier otro error (permisos, disco) se propaga: no es "no existe".
        throw error;
      }
    },

    getUrl(key: string): string {
      // El driver local no transforma imagenes: devuelve la URL base tal cual.
      return `${baseUrlPublica.replace(/\/+$/, '')}/${key.replace(/^\/+/, '')}`;
    },
  };
}
