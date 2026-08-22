import { z } from 'zod';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_DOCUMENT_BYTES,
  MAX_IMAGE_BYTES,
  MEDIA_FOLDERS,
} from '@/lib/constants';
import { textoOpcional } from './common';

/**
 * Validacion de subida de medios (docs/data-model.md §7).
 * TODO lo de aqui se revalida EN EL SERVIDOR: el cliente solo lo usa para dar
 * feedback temprano, nunca como unica barrera.
 */

export const mediaKindSchema = z.enum(['IMAGE', 'DOCUMENT']);

export const mediaMetadataSchema = z
  .object({
    kind: mediaKindSchema.default('IMAGE'),
    folder: z.enum(MEDIA_FOLDERS).default('general'),
    alt: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((valor) => (valor === undefined || valor === '' ? null : valor)),
    title: textoOpcional(120),
    /** Si viene, se reemplaza ese asset y se borra el archivo anterior del storage. */
    replacesId: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((valor) => (valor === undefined || valor === '' ? null : valor)),
  })
  .refine((valor) => valor.kind !== 'IMAGE' || valor.alt !== null, {
    message:
      'Escribe un texto alternativo: describe la imagen para quienes usan lector de pantalla.',
    path: ['alt'],
  })
  .refine(
    (valor) => valor.alt === null || (valor.alt.length >= 3 && valor.alt.length <= 160),
    {
      message: 'El texto alternativo debe tener entre 3 y 160 caracteres.',
      path: ['alt'],
    }
  );

export type MediaMetadataInput = z.input<typeof mediaMetadataSchema>;
export type MediaMetadataParsed = z.output<typeof mediaMetadataSchema>;

export type ArchivoValidado = {
  mimeType: string;
  bytes: number;
  kind: 'IMAGE' | 'DOCUMENT';
};

/**
 * Valida tipo MIME y tamano del archivo real. Devuelve un mensaje en espanol
 * en vez de lanzar, para que la Server Action lo entregue tal cual al panel.
 */
export function validarArchivo(
  mimeType: string,
  bytes: number,
  kindDeclarado: 'IMAGE' | 'DOCUMENT'
): { ok: true; datos: ArchivoValidado } | { ok: false; error: string } {
  if (bytes <= 0) {
    return { ok: false, error: 'El archivo está vacío.' };
  }

  if (kindDeclarado === 'DOCUMENT') {
    if (!(ALLOWED_DOCUMENT_MIME_TYPES as readonly string[]).includes(mimeType)) {
      return { ok: false, error: 'Solo se permiten archivos PDF.' };
    }
    if (bytes > MAX_DOCUMENT_BYTES) {
      return { ok: false, error: 'El archivo no puede superar los 10 MB.' };
    }
    return { ok: true, datos: { mimeType, bytes, kind: 'DOCUMENT' } };
  }

  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return {
      ok: false,
      error: 'Formato no permitido. Usa JPG, PNG, WebP, AVIF o SVG.',
    };
  }
  if (bytes > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'La imagen no puede superar los 5 MB.' };
  }
  return { ok: true, datos: { mimeType, bytes, kind: 'IMAGE' } };
}
