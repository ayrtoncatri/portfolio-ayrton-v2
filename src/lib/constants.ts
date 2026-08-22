/**
 * Constantes transversales del dominio.
 */

/** PK de todas las entidades singleton (docs/data-model.md §1). */
export const SINGLETON_ID = 'singleton';

/** Limites de subida validados en el servidor (docs/data-model.md §7). */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = ['application/pdf'] as const;

/** Carpetas logicas del gestor de medios (docs/data-model.md §3.2). */
export const MEDIA_FOLDERS = [
  'hero',
  'about',
  'projects',
  'experience',
  'skills',
  'seo',
  'documents',
  'general',
] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

/**
 * Red de seguridad temporal de las rutas publicas (ADR-001 §9.2).
 * Si alguna vez se perdiera una invalidacion por un bug, el desfase maximo es
 * una hora en lugar de ser permanente.
 */
export const PUBLIC_ROUTE_REVALIDATE_SECONDS = 3600;
