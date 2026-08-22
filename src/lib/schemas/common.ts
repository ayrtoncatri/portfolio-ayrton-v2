import { z } from 'zod';

/**
 * Primitivas de validacion compartidas (docs/data-model.md §7).
 *
 * Regla del proyecto: UN solo esquema por entidad, importado tanto por el
 * formulario del panel (React Hook Form + zodResolver) como por la Server
 * Action. Ninguna regla se duplica y todos los mensajes van en español de Chile.
 */

export const MENSAJES = {
  requerido: 'Este campo es obligatorio.',
  url: 'Ingresa una URL válida que comience con http:// o https://',
  email: 'Ingresa un correo electrónico válido.',
  slug: 'Usa solo minúsculas, números y guiones (ejemplo: mi-proyecto).',
  hex: 'Usa un color en formato hexadecimal de 6 dígitos, como #0B1220.',
  numero: 'Ingresa un número válido.',
} as const;

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
export const PHONE_REGEX = /^\+?[0-9 ()-]{8,20}$/;

/** Texto obligatorio con rango de longitud y mensaje propio. */
export function textoRequerido(min: number, max: number, mensaje: string) {
  return z.string().trim().min(min, mensaje).max(max, mensaje);
}

/**
 * Texto opcional: un input vacio se guarda como `null`, jamas como `""`
 * (docs/data-model.md §7, reglas transversales).
 */
export function textoOpcional(max: number, mensaje?: string) {
  return z
    .string()
    .trim()
    .max(max, mensaje ?? `Máximo ${max} caracteres.`)
    .optional()
    .nullable()
    .transform((valor) => (valor === undefined || valor === '' ? null : valor));
}

/** URL absoluta http/https obligatoria. */
export const urlAbsoluta = z
  .string()
  .trim()
  .refine((valor) => /^https?:\/\//i.test(valor), MENSAJES.url)
  .pipe(z.url(MENSAJES.url));

/** URL absoluta http/https opcional; vacio ⇒ null. */
export const urlOpcional = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((valor) => (valor === undefined || valor === '' ? null : valor))
  .refine((valor) => valor === null || /^https?:\/\/\S+$/i.test(valor), MENSAJES.url);

/**
 * Enlace de navegacion: ruta interna que empieza con `/` o URL absoluta.
 * Es la regla del `href` de los CTA del hero (docs/data-model.md §7).
 */
export const enlaceInternoOAbsoluto = z
  .string()
  .trim()
  .min(1, MENSAJES.requerido)
  .max(500, 'Máximo 500 caracteres.')
  .refine(
    (valor) => valor.startsWith('/') || /^https?:\/\//i.test(valor),
    'El enlace debe ser una ruta del sitio (por ejemplo /proyectos) o una URL completa.'
  );

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, MENSAJES.requerido)
  .max(255, 'Máximo 255 caracteres.')
  .pipe(z.email(MENSAJES.email));

export const emailOpcional = z
  .string()
  .trim()
  .toLowerCase()
  .optional()
  .nullable()
  .transform((valor) => (valor === undefined || valor === '' ? null : valor))
  .refine(
    (valor) => valor === null || z.email().safeParse(valor).success,
    MENSAJES.email
  );

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'La URL debe tener al menos 3 caracteres.')
  .max(140, 'Máximo 140 caracteres.')
  .regex(SLUG_REGEX, MENSAJES.slug);

export const colorHex = z.string().trim().regex(HEX_COLOR_REGEX, MENSAJES.hex);

/** Identificador de MediaAsset. Vacio ⇒ null (imagen quitada). */
export function idDeMedioOpcional(mensaje: string) {
  return z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((valor) => (valor === undefined || valor === '' ? null : valor))
    .refine((valor) => valor === null || valor.length > 0, mensaje);
}

/** Entero en rango, tolerante a strings de formularios HTML. */
export function enteroEnRango(min: number, max: number, mensaje: string) {
  return z.coerce.number(mensaje).int(mensaje).min(min, mensaje).max(max, mensaje);
}

/** Entero opcional en rango; vacio ⇒ null. */
export function enteroOpcionalEnRango(min: number, max: number, mensaje: string) {
  return z
    .union([z.literal(''), z.coerce.number()])
    .optional()
    .nullable()
    .transform((valor) =>
      valor === '' || valor === undefined || valor === null ? null : Number(valor)
    )
    .refine(
      (valor) =>
        valor === null || (Number.isInteger(valor) && valor >= min && valor <= max),
      mensaje
    );
}

/** Booleano tolerante a los `"on"` / `"true"` de un formulario HTML. */
export const booleano = z
  .union([
    z.boolean(),
    z.literal('true'),
    z.literal('false'),
    z.literal('on'),
    z.literal(''),
  ])
  .transform((valor) => valor === true || valor === 'true' || valor === 'on');

/** Fecha `YYYY-MM-DD` obligatoria. */
export function fechaRequerida(mensaje: string) {
  return z
    .string()
    .trim()
    .min(1, mensaje)
    .refine((valor) => !Number.isNaN(Date.parse(valor)), mensaje)
    .transform((valor) => new Date(`${valor.slice(0, 10)}T00:00:00.000Z`));
}

/** Fecha `YYYY-MM-DD` opcional; vacio ⇒ null. */
export function fechaOpcional(mensaje: string) {
  return z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((valor) => (valor === undefined || valor === '' ? null : valor))
    .refine((valor) => valor === null || !Number.isNaN(Date.parse(valor)), mensaje)
    .transform((valor) =>
      valor === null ? null : new Date(`${valor.slice(0, 10)}T00:00:00.000Z`)
    );
}

/**
 * Contrato de reordenamiento (docs/data-model.md §6, punto 5).
 * El panel envia el array COMPLETO de ids en el orden deseado; la Server Action
 * reescribe `0..n-1` dentro de una unica transaccion.
 */
export const reordenSchema = z.object({
  ids: z
    .array(z.string().min(1))
    .min(1, 'No hay elementos que reordenar.')
    .max(200, 'Demasiados elementos para reordenar de una vez.')
    .refine(
      (ids) => new Set(ids).size === ids.length,
      'La lista tiene elementos repetidos.'
    ),
});

export type ReordenInput = z.infer<typeof reordenSchema>;

/** Normaliza cualquier texto a slug (para `Tag`, categorias y proyectos). */
export function slugify(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}
