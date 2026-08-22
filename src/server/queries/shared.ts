/**
 * Fragmentos de `select` compartidos por las consultas publicas.
 *
 * Regla de oro: el sitio publico jamas selecciona campos sensibles. Aqui se
 * centraliza que forma tiene "un medio" para que ninguna consulta improvise.
 */
export const mediaSelect = {
  id: true,
  url: true,
  alt: true,
  width: true,
  height: true,
  mimeType: true,
  blurDataUrl: true,
} as const;
