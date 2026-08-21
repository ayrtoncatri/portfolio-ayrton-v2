import { randomBytes } from 'node:crypto';
import path from 'node:path';
import type { MediaFolder } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { slugify } from '@/lib/schemas/common';
import { validarArchivo } from '@/lib/schemas/media';
import { getStorageAdapter, PROVIDER_A_ENUM } from '@/lib/storage';
import type { MediaAsset } from '@/generated/prisma/client';

/**
 * Servicio de medios: subir, reemplazar y eliminar.
 *
 * Es la unica pieza que conoce a la vez el adaptador de storage y la tabla
 * `MediaAsset`. Las Server Actions y los route handlers pasan por aqui; nadie
 * llama al adaptador por su cuenta.
 *
 * Contrato de reemplazo (brief §6): al reemplazar se CONSERVA el id del
 * `MediaAsset` para que ninguna entidad que lo referencie quede colgando, y se
 * BORRA el objeto anterior del storage para no dejar huerfanos.
 */

export type ResultadoDeMedio =
  { ok: true; medio: MediaAsset } | { ok: false; error: string };

const EXTENSION_POR_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf',
};

/**
 * Construye una clave de storage estable y segura.
 * Nunca se usa el nombre original crudo: se normaliza y se le agrega un sufijo
 * aleatorio para evitar colisiones y sobrescrituras accidentales.
 */
function construirClave(
  folder: MediaFolder,
  nombreOriginal: string,
  mimeType: string
): string {
  const extension =
    EXTENSION_POR_MIME[mimeType] ??
    path.extname(nombreOriginal).replace('.', '').toLowerCase() ??
    'bin';

  const base =
    slugify(path.basename(nombreOriginal, path.extname(nombreOriginal))) || 'archivo';

  const sufijo = randomBytes(4).toString('hex');

  return `${folder}/${base.slice(0, 60)}-${sufijo}.${extension}`;
}

/**
 * Dimensiones de la imagen. Si `sharp` no puede leerla (SVG, formato exotico)
 * se devuelve `null` y se registra el motivo: nunca se falla la subida entera
 * por no poder medir un ancho.
 */
async function medirImagen(
  buffer: Buffer,
  mimeType: string
): Promise<{ width: number; height: number } | null> {
  if (mimeType === 'image/svg+xml') return null;

  try {
    const { default: sharp } = await import('sharp');
    const metadata = await sharp(buffer).metadata();
    if (typeof metadata.width === 'number' && typeof metadata.height === 'number') {
      return { width: metadata.width, height: metadata.height };
    }
    return null;
  } catch (error) {
    console.warn(
      '[media] no se pudieron leer las dimensiones de la imagen:',
      error instanceof Error ? error.message : error
    );
    return null;
  }
}

export type EntradaDeSubida = {
  archivo: File;
  kind: 'IMAGE' | 'DOCUMENT';
  folder: MediaFolder;
  alt: string | null;
  title: string | null;
  /** Si viene, se reemplaza ese asset conservando su id. */
  replacesId: string | null;
  uploadedById: string | null;
};

export async function guardarMedio(entrada: EntradaDeSubida): Promise<ResultadoDeMedio> {
  const { archivo } = entrada;

  if (!(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, error: 'Selecciona un archivo para subir.' };
  }

  // Validacion EN EL SERVIDOR del tipo MIME y del tamano. El cliente valida lo
  // mismo, pero jamas se confia en el cliente (brief §6).
  const validacion = validarArchivo(archivo.type, archivo.size, entrada.kind);
  if (!validacion.ok) {
    return { ok: false, error: validacion.error };
  }

  const buffer = Buffer.from(await archivo.arrayBuffer());

  // Segunda comprobacion sobre los bytes reales: `File.size` viene del cliente.
  const revalidacion = validarArchivo(archivo.type, buffer.byteLength, entrada.kind);
  if (!revalidacion.ok) {
    return { ok: false, error: revalidacion.error };
  }

  const anterior = entrada.replacesId
    ? await prisma.mediaAsset.findUnique({ where: { id: entrada.replacesId } })
    : null;

  if (entrada.replacesId && !anterior) {
    return {
      ok: false,
      error: 'El archivo que intentas reemplazar ya no existe. Recarga la página.',
    };
  }

  const adaptador = getStorageAdapter();
  const clave = construirClave(entrada.folder, archivo.name, archivo.type);

  const guardado = await adaptador.put({
    body: buffer,
    key: clave,
    contentType: archivo.type,
    cacheControl: 'public, max-age=31536000, immutable',
    metadata: { folder: entrada.folder, kind: entrada.kind },
  });

  const dimensiones =
    entrada.kind === 'IMAGE' ? await medirImagen(buffer, archivo.type) : null;

  const datos = {
    kind: entrada.kind,
    provider: PROVIDER_A_ENUM[adaptador.provider],
    storageKey: guardado.key,
    url: guardado.url,
    mimeType: archivo.type,
    bytes: guardado.bytes,
    width: guardado.width ?? dimensiones?.width ?? null,
    height: guardado.height ?? dimensiones?.height ?? null,
    checksum: guardado.checksum ?? null,
    alt: entrada.alt,
    title: entrada.title,
    folder: entrada.folder,
    uploadedById: entrada.uploadedById,
  };

  if (anterior) {
    const actualizado = await prisma.mediaAsset.update({
      where: { id: anterior.id },
      data: datos,
    });

    // El objeto viejo se borra DESPUES de que la fila apunte al nuevo: si el
    // borrado falla, queda un huerfano recuperable, no una referencia rota.
    if (anterior.storageKey !== guardado.key || anterior.provider !== datos.provider) {
      try {
        await adaptador.delete(anterior.storageKey);
      } catch (error) {
        console.error(
          `[media] el archivo anterior "${anterior.storageKey}" no se pudo borrar del storage:`,
          error
        );
      }
    }

    return { ok: true, medio: actualizado };
  }

  const creado = await prisma.mediaAsset.create({ data: datos });
  return { ok: true, medio: creado };
}

export type ResultadoDeBorrado =
  { ok: true; mensaje: string } | { ok: false; error: string; referencias?: number };

/**
 * Borra un medio. Si esta referenciado por alguna entidad exige confirmacion
 * explicita (`forzar`), tal como pide docs/data-model.md §10 punto 8.
 *
 * Las FK a `MediaAsset` son `SetNull`, asi que borrar una imagen nunca borra
 * contenido: solo deja el campo vacio.
 */
export async function eliminarMedio(
  id: string,
  opciones: { forzar: boolean; referencias: number }
): Promise<ResultadoDeBorrado> {
  const medio = await prisma.mediaAsset.findUnique({ where: { id } });

  if (!medio) {
    return { ok: false, error: 'El archivo ya no existe.' };
  }

  if (opciones.referencias > 0 && !opciones.forzar) {
    return {
      ok: false,
      error: `Este archivo se usa en ${opciones.referencias} lugar(es) del sitio. Confirma que quieres borrarlo de todos modos.`,
      referencias: opciones.referencias,
    };
  }

  await prisma.mediaAsset.delete({ where: { id } });

  const adaptador = getStorageAdapter();
  try {
    await adaptador.delete(medio.storageKey);
  } catch (error) {
    console.error(
      `[media] la fila se borro pero el archivo "${medio.storageKey}" sigue en el storage:`,
      error
    );
    return {
      ok: true,
      mensaje:
        'El archivo se quitó del sitio, pero no se pudo borrar del almacenamiento. Revisa los logs del servidor.',
    };
  }

  return { ok: true, mensaje: 'Archivo eliminado.' };
}
