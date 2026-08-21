'use server';

import { updateTag } from 'next/cache';
import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import { requireAdmin } from '@/lib/auth';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID, type MediaFolder } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { eliminarMedio, guardarMedio } from '@/lib/media/service';
import { mediaMetadataSchema } from '@/lib/schemas/media';
import { textoOpcional } from '@/lib/schemas/common';
import { contarReferenciasDeMedio } from '@/server/queries/media';

/**
 * Gestion de medios: subir, reemplazar y eliminar (brief §6).
 *
 * TODAS las secciones publicas etiquetan sus consultas tambien con `media`
 * (ver `src/server/queries/*`), asi que invalidar ese unico tag refresca
 * cualquier pagina que muestre el archivo tocado — que es exactamente la regla
 * "media + el tag de cada seccion que lo referencia" del ADR §9.2.
 */

type ResumenDeMedio = {
  id: string;
  url: string;
  alt: string | null;
  kind: 'IMAGE' | 'DOCUMENT';
  mimeType: string;
  bytes: number;
  width: number | null;
  height: number | null;
};

export async function subirMedio(
  formData: FormData
): Promise<ActionResult<ResumenDeMedio | null>> {
  return ejecutarAccion('subirMedio', async () => {
    const usuario = await requireAdmin();

    const archivo = formData.get('file');
    if (!(archivo instanceof File)) {
      return fallo<ResumenDeMedio | null>('Selecciona un archivo para subir.');
    }

    const validacion = validar(mediaMetadataSchema, {
      kind: formData.get('kind') ?? 'IMAGE',
      folder: formData.get('folder') ?? 'general',
      alt: formData.get('alt'),
      title: formData.get('title'),
      replacesId: formData.get('replacesId'),
    });
    if (!validacion.ok) return validacion.resultado;
    const meta = validacion.datos;

    const resultado = await guardarMedio({
      archivo,
      kind: meta.kind,
      folder: meta.folder as MediaFolder,
      alt: meta.alt,
      title: meta.title,
      replacesId: meta.replacesId,
      uploadedById: usuario.id,
    });

    if (!resultado.ok) {
      return fallo<ResumenDeMedio | null>(resultado.error);
    }

    updateTag(CACHE_TAGS.media);

    const { medio } = resultado;

    return exito<ResumenDeMedio | null>(
      {
        id: medio.id,
        url: medio.url,
        alt: medio.alt,
        kind: medio.kind,
        mimeType: medio.mimeType,
        bytes: medio.bytes,
        width: medio.width,
        height: medio.height,
      },
      meta.replacesId ? 'Archivo reemplazado.' : 'Archivo subido.'
    );
  });
}

/** Edita solo los metadatos (alt, titulo). No toca el archivo del storage. */
export async function actualizarMetadatosDeMedio(
  id: string,
  entrada: { alt: string | null; title: string | null }
): Promise<ActionResult<null>> {
  return ejecutarAccion('actualizarMetadatosDeMedio', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador del archivo.');

    const medio = await prisma.mediaAsset.findUnique({
      where: { id },
      select: { kind: true },
    });
    if (!medio) return fallo<null>('El archivo ya no existe.');

    const alt = textoOpcional(160).safeParse(entrada.alt);
    if (!alt.success) {
      return fallo<null>('El texto alternativo debe tener entre 3 y 160 caracteres.', {
        alt: ['El texto alternativo debe tener entre 3 y 160 caracteres.'],
      });
    }

    // Accesibilidad (brief §6): toda imagen necesita `alt`.
    if (medio.kind === 'IMAGE' && (alt.data === null || alt.data.length < 3)) {
      const mensaje =
        'Escribe un texto alternativo: describe la imagen para quienes usan lector de pantalla.';
      return fallo<null>(mensaje, { alt: [mensaje] });
    }

    const title = textoOpcional(120).safeParse(entrada.title);
    if (!title.success) {
      return fallo<null>('El título no puede superar los 120 caracteres.', {
        title: ['El título no puede superar los 120 caracteres.'],
      });
    }

    await prisma.mediaAsset.update({
      where: { id },
      data: { alt: alt.data, title: title.data },
    });

    updateTag(CACHE_TAGS.media);

    return exito(null, 'Datos del archivo guardados.');
  });
}

/**
 * Borra un medio. Primero informa cuantas entidades lo usan
 * (docs/data-model.md §10, punto 8) y solo borra si se confirma.
 */
export async function borrarMedio(
  id: string,
  forzar = false
): Promise<ActionResult<{ referencias: number } | null>> {
  return ejecutarAccion('borrarMedio', async () => {
    await requireAdmin();

    if (!id)
      return fallo<{ referencias: number } | null>('Falta el identificador del archivo.');

    const referencias = await contarReferenciasDeMedio(id);

    const resultado = await eliminarMedio(id, {
      forzar,
      referencias: referencias.total,
    });

    if (!resultado.ok) {
      return fallo<{ referencias: number } | null>(resultado.error, {
        _form: [resultado.error],
      });
    }

    updateTag(CACHE_TAGS.media);

    return exito<{ referencias: number } | null>(
      { referencias: referencias.total },
      resultado.mensaje
    );
  });
}

/**
 * Sube o reemplaza el CV en PDF y lo deja como CV vigente del sitio.
 *
 * Usa exactamente el mismo mecanismo de storage que las imagenes (brief §6):
 * cambia el `kind` a DOCUMENT y la carpeta a `documents`, nada mas.
 */
export async function reemplazarCv(
  formData: FormData
): Promise<ActionResult<{ id: string; url: string } | null>> {
  return ejecutarAccion('reemplazarCv', async () => {
    const usuario = await requireAdmin();

    const archivo = formData.get('file');
    if (!(archivo instanceof File)) {
      return fallo<{ id: string; url: string } | null>('Selecciona el PDF del CV.');
    }

    const settings = await prisma.siteSettings.findUnique({
      where: { id: SINGLETON_ID },
      select: { cvAssetId: true },
    });

    const resultado = await guardarMedio({
      archivo,
      kind: 'DOCUMENT',
      folder: 'documents',
      alt: null,
      title: 'CV Ayrton Catri',
      // Se reemplaza el asset existente para no acumular PDF viejos en el storage.
      replacesId: settings?.cvAssetId ?? null,
      uploadedById: usuario.id,
    });

    if (!resultado.ok) {
      return fallo<{ id: string; url: string } | null>(resultado.error);
    }

    const { medio } = resultado;

    await prisma.siteSettings.update({
      where: { id: SINGLETON_ID },
      data: { cvAssetId: medio.id, cvUpdatedAt: new Date(), updatedById: usuario.id },
    });

    updateTag(CACHE_TAGS.media);
    updateTag(CACHE_TAGS.settings);
    updateTag(CACHE_TAGS.hero);

    return exito<{ id: string; url: string } | null>(
      { id: medio.id, url: medio.url },
      'CV actualizado.'
    );
  });
}
