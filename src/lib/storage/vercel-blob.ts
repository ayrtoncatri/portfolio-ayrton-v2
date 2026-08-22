import { createHash } from 'node:crypto';
import { del, head, put } from '@vercel/blob';
import {
  ErrorDeConfiguracionDeStorage,
  type PutObjectInput,
  type StorageAdapter,
  type StoredObject,
} from './types';

/**
 * Driver de Vercel Blob.
 *
 * La clave que guardamos en `MediaAsset.storageKey` es el `pathname` del blob,
 * no la URL: asi la fila sigue siendo valida aunque cambie el dominio del store.
 */
export function crearDriverVercelBlob(): StorageAdapter {
  const token = process.env.BLOB_READ_WRITE_TOKEN;

  if (!token) {
    throw new ErrorDeConfiguracionDeStorage(
      'STORAGE_DRIVER=vercel-blob pero falta BLOB_READ_WRITE_TOKEN. ' +
        'Créalo en Vercel > Storage > Blob > Tokens y agrégalo al .env.'
    );
  }

  const prefijo = (process.env.STORAGE_KEY_PREFIX ?? 'portfolio').replace(/\/+$/, '');

  function claveCompleta(key: string): string {
    return `${prefijo}/${key.replace(/^\/+/, '')}`;
  }

  return {
    provider: 'vercel-blob',

    async put(input: PutObjectInput): Promise<StoredObject> {
      const pathname = claveCompleta(input.key);

      const resultado = await put(pathname, input.body, {
        access: 'public',
        token,
        contentType: input.contentType,
        cacheControlMaxAge: input.cacheControl ? undefined : 31_536_000,
        // Sin sufijo aleatorio: queremos que reemplazar un archivo con la misma
        // clave sobrescriba, no que deje huerfanos con nombres distintos.
        addRandomSuffix: false,
        allowOverwrite: true,
      });

      return {
        key: resultado.pathname,
        url: resultado.url,
        bytes: input.body.byteLength,
        contentType: input.contentType,
        checksum: createHash('sha256').update(input.body).digest('hex'),
      };
    },

    async delete(key: string): Promise<void> {
      try {
        await del(key.startsWith(prefijo) ? key : claveCompleta(key), { token });
      } catch (error) {
        // `del` lanza si el blob no existe. El contrato exige idempotencia,
        // asi que solo ese caso se traga; el resto se propaga.
        const mensaje = error instanceof Error ? error.message : String(error);
        if (!/not.?found|does not exist/i.test(mensaje)) throw error;
      }
    },

    async exists(key: string): Promise<boolean> {
      try {
        await head(key.startsWith(prefijo) ? key : claveCompleta(key), { token });
        return true;
      } catch (error) {
        const mensaje = error instanceof Error ? error.message : String(error);
        if (/not.?found|does not exist/i.test(mensaje)) return false;
        throw error;
      }
    },

    getUrl(key: string): string {
      // Vercel Blob no expone transformaciones: se devuelve la URL almacenada.
      // Quien la necesite debe leer `MediaAsset.url`, que es la fuente de verdad.
      return key;
    },
  };
}
