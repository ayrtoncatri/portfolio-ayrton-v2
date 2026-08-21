import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { PrismaClient } from '@/generated/prisma/client';
import { getStorageAdapter, PROVIDER_A_ENUM } from '@/lib/storage';
import type { LogDelSeed } from './log';

/**
 * Siembra de medios (docs/data-model.md §9.4, paso 2): los archivos van primero,
 * porque todo lo demas los referencia.
 *
 * Dos caminos distintos y deliberados:
 *
 *  - El CV se SUBE por el adaptador de storage vigente. Es un archivo que vive
 *    en este repo (`docs/cv-ayrton-catri.pdf`) y que el panel debe poder
 *    reemplazar, asi que tiene que quedar bajo nuestro control.
 *  - Las imagenes de fondo del sitio actual YA VIVEN en la cuenta de Cloudinary
 *    del dueno. Volver a subirlas duplicaria 2 MB por nada. Se registra la fila
 *    `MediaAsset` apuntando a la URL existente con `provider = CLOUDINARY`, que
 *    es justo lo que permite docs/data-model.md §8: "cambiar de driver no
 *    invalida lo ya subido".
 */

const CLAVE_DEL_CV = 'documents/cv-ayrton-catri.pdf';

export async function sembrarCv(
  prisma: PrismaClient,
  log: LogDelSeed,
  uploadedById: string
): Promise<string | null> {
  const rutaPdf = path.join(process.cwd(), 'docs', 'cv-ayrton-catri.pdf');

  let contenido: Buffer;
  try {
    contenido = readFileSync(rutaPdf);
  } catch (error) {
    log.advertencia(
      `No se pudo leer ${rutaPdf}: ${(error as Error).message}. El sitio quedara sin CV descargable.`
    );
    log.registrar(
      'HUECO',
      'Configuración',
      'No hay CV cargado: /api/cv devolverá 404 hasta que se suba uno desde el panel',
      'H10'
    );
    return null;
  }

  const adaptador = getStorageAdapter();

  const guardado = await adaptador.put({
    body: contenido,
    key: CLAVE_DEL_CV,
    contentType: 'application/pdf',
    cacheControl: 'public, max-age=3600',
    metadata: { folder: 'documents', kind: 'DOCUMENT' },
  });

  const provider = PROVIDER_A_ENUM[adaptador.provider];

  const medio = await prisma.mediaAsset.upsert({
    where: { provider_storageKey: { provider, storageKey: guardado.key } },
    create: {
      kind: 'DOCUMENT',
      provider,
      storageKey: guardado.key,
      url: guardado.url,
      mimeType: 'application/pdf',
      bytes: guardado.bytes,
      checksum: guardado.checksum ?? createHash('sha256').update(contenido).digest('hex'),
      title: 'CV Ayrton Catri',
      folder: 'documents',
      uploadedById,
    },
    update: {
      url: guardado.url,
      bytes: guardado.bytes,
      checksum: guardado.checksum ?? createHash('sha256').update(contenido).digest('hex'),
    },
    select: { id: true },
  });

  log.paso(`CV subido por el driver "${adaptador.provider}" como ${guardado.key}`);

  return medio.id;
}

/**
 * Extrae el `public_id` de una URL de entrega de Cloudinary.
 * `.../image/upload/v1764081732/fondo-nordico_wfv6z4.png` -> `fondo-nordico_wfv6z4`
 */
export function publicIdDeCloudinary(url: string): string | null {
  const coincidencia = /\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i.exec(url);
  return coincidencia?.[1] ?? null;
}

function mimeDesdeUrl(url: string): string {
  const extension = path.extname(new URL(url).pathname).toLowerCase();
  switch (extension) {
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.avif':
      return 'image/avif';
    case '.svg':
      return 'image/svg+xml';
    default:
      return 'image/jpeg';
  }
}

export type ImagenRemota = {
  url: string;
  alt: string;
  title: string;
  folder: string;
  bytes: number;
};

/**
 * Registra una imagen que ya vive en Cloudinary, sin volver a subirla.
 * Idempotente por la clave natural `(provider, storageKey)`.
 */
export async function registrarImagenRemota(
  prisma: PrismaClient,
  log: LogDelSeed,
  imagen: ImagenRemota,
  uploadedById: string
): Promise<string | null> {
  const publicId = publicIdDeCloudinary(imagen.url);

  if (!publicId) {
    log.advertencia(
      `La URL "${imagen.url}" no parece de Cloudinary: no se registro como medio.`
    );
    return null;
  }

  const medio = await prisma.mediaAsset.upsert({
    where: {
      provider_storageKey: { provider: 'CLOUDINARY', storageKey: publicId },
    },
    create: {
      kind: 'IMAGE',
      provider: 'CLOUDINARY',
      storageKey: publicId,
      url: imagen.url,
      mimeType: mimeDesdeUrl(imagen.url),
      bytes: imagen.bytes,
      alt: imagen.alt.slice(0, 160),
      title: imagen.title.slice(0, 120),
      folder: imagen.folder,
      uploadedById,
    },
    update: {
      url: imagen.url,
      bytes: imagen.bytes,
      alt: imagen.alt.slice(0, 160),
    },
    select: { id: true },
  });

  return medio.id;
}
