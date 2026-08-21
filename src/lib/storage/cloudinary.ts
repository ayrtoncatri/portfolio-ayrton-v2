import { createHash } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import {
  ErrorDeConfiguracionDeStorage,
  type PutObjectInput,
  type StorageAdapter,
  type StoredObject,
} from './types';

/**
 * Driver de Cloudinary — proveedor por defecto en produccion, porque es el que
 * ya usa el sitio actual (ADR-001, supuesto S-5).
 *
 * `storageKey` guarda el `public_id` COMPLETO con extension, para que borrar y
 * reemplazar funcionen sin reconstruir nada.
 */
export function crearDriverCloudinary(): StorageAdapter {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const faltantes = [
    !cloudName && 'CLOUDINARY_CLOUD_NAME',
    !apiKey && 'CLOUDINARY_API_KEY',
    !apiSecret && 'CLOUDINARY_API_SECRET',
  ].filter(Boolean);

  if (faltantes.length > 0) {
    throw new ErrorDeConfiguracionDeStorage(
      `STORAGE_DRIVER=cloudinary pero faltan variables: ${faltantes.join(', ')}. ` +
        'Se obtienen en el dashboard de Cloudinary > Product Environment Credentials.'
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const prefijo = (process.env.STORAGE_KEY_PREFIX ?? 'portfolio').replace(/\/+$/, '');

  function publicIdDesdeClave(key: string): string {
    const limpia = key.replace(/^\/+/, '');
    return limpia.startsWith(`${prefijo}/`) ? limpia : `${prefijo}/${limpia}`;
  }

  /** Cloudinary trata los PDF como `raw`, no como `image`. */
  function tipoDeRecurso(contentType: string): 'image' | 'raw' {
    return contentType === 'application/pdf' ? 'raw' : 'image';
  }

  return {
    provider: 'cloudinary',

    async put(input: PutObjectInput): Promise<StoredObject> {
      const publicId = publicIdDesdeClave(input.key);
      const resourceType = tipoDeRecurso(input.contentType);

      const resultado = await new Promise<{
        public_id: string;
        secure_url: string;
        bytes: number;
        width?: number;
        height?: number;
      }>((resolver, rechazar) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            public_id: publicId,
            resource_type: resourceType,
            overwrite: true,
            invalidate: true,
            // `use_filename: false` + public_id explicito: la clave la manda
            // nuestro codigo, no el nombre del archivo que suba el usuario.
            use_filename: false,
            unique_filename: false,
            context: input.metadata,
          },
          (error, respuesta) => {
            if (error) {
              rechazar(
                new Error(
                  `Cloudinary rechazó la subida: ${error.message ?? String(error)}`
                )
              );
              return;
            }
            if (!respuesta) {
              rechazar(new Error('Cloudinary no devolvió respuesta para la subida.'));
              return;
            }
            resolver({
              public_id: respuesta.public_id,
              secure_url: respuesta.secure_url,
              bytes: respuesta.bytes,
              width: respuesta.width,
              height: respuesta.height,
            });
          }
        );
        stream.end(input.body);
      });

      return {
        key: resultado.public_id,
        url: resultado.secure_url,
        bytes: resultado.bytes || input.body.byteLength,
        contentType: input.contentType,
        width: resultado.width,
        height: resultado.height,
        checksum: createHash('sha256').update(input.body).digest('hex'),
      };
    },

    async delete(key: string): Promise<void> {
      const publicId = publicIdDesdeClave(key);
      // Se intenta en ambos tipos de recurso: no sabemos si era imagen o PDF.
      for (const resourceType of ['image', 'raw'] as const) {
        const respuesta = await cloudinary.uploader.destroy(publicId, {
          resource_type: resourceType,
          invalidate: true,
        });
        if (respuesta.result === 'ok') return;
      }
      // `not found` es exito para un borrado idempotente: no se lanza.
    },

    async exists(key: string): Promise<boolean> {
      const publicId = publicIdDesdeClave(key);
      for (const resourceType of ['image', 'raw'] as const) {
        try {
          await cloudinary.api.resource(publicId, { resource_type: resourceType });
          return true;
        } catch (error) {
          const codigo = (error as { http_code?: number }).http_code;
          if (codigo !== 404) throw error;
        }
      }
      return false;
    },

    getUrl(key: string, transform?: { width?: number; quality?: number }): string {
      return cloudinary.url(publicIdDesdeClave(key), {
        secure: true,
        fetch_format: 'auto',
        quality: transform?.quality ?? 'auto',
        width: transform?.width,
        crop: transform?.width ? 'limit' : undefined,
      });
    },
  };
}
