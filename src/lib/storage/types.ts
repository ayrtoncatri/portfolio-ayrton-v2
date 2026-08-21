/**
 * Contrato del adaptador de storage (docs/data-model.md §8).
 *
 * El codigo de negocio NUNCA importa un driver concreto ni construye URLs a
 * mano: siempre `getStorageAdapter()` y `MediaAsset.url`.
 */

export type StorageProviderName = 'local' | 'vercel-blob' | 'cloudinary';

export interface PutObjectInput {
  /** Contenido del archivo. Buffer para evitar dependencias de stream entre drivers. */
  body: Buffer;
  /** Ruta logica SIN slash inicial: "projects/beatbox-cover.webp". El driver antepone su prefijo. */
  key: string;
  contentType: string;
  /** Cache-Control sugerido. Los drivers que no lo soporten deben ignorarlo, no fallar. */
  cacheControl?: string;
  /** Metadatos opcionales. Cloudinary y Blob los mapean a sus propias etiquetas. */
  metadata?: Record<string, string>;
}

export interface StoredObject {
  /** Clave definitiva en el proveedor. Puede diferir de la pedida (dedupe, sufijos). */
  key: string;
  url: string;
  bytes: number;
  contentType: string;
  width?: number;
  height?: number;
  checksum?: string;
}

export interface StorageAdapter {
  readonly provider: StorageProviderName;
  put(input: PutObjectInput): Promise<StoredObject>;
  /** Idempotente: borrar algo inexistente NO lanza error. */
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  /** URL publica. `transform` es best-effort: los drivers que no la soporten devuelven la URL base. */
  getUrl(key: string, transform?: { width?: number; quality?: number }): string;
}

/** Mapeo al enum `StorageProvider` de Prisma. */
export const PROVIDER_A_ENUM = {
  local: 'LOCAL',
  'vercel-blob': 'VERCEL_BLOB',
  cloudinary: 'CLOUDINARY',
} as const;

/** Error de configuracion del storage. Se lanza al arrancar, nunca a media subida. */
export class ErrorDeConfiguracionDeStorage extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorDeConfiguracionDeStorage';
  }
}
