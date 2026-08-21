/**
 * Tags canonicos de cache (ADR-001 §9.2).
 *
 * Unica fuente de verdad: ninguna consulta ni Server Action escribe un tag a
 * mano. El contrato de nombres es identico tanto si la lectura usa `"use cache"`
 * como si usa el helper clasico de cache por tags, que es exactamente la razon
 * por la que vive centralizado aqui.
 */

export const CACHE_TAGS = {
  hero: 'hero',
  about: 'about',
  experience: 'experience',
  projects: 'projects',
  skills: 'skills',
  contact: 'contact',
  settings: 'settings',
  media: 'media',
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/** Tag por proyecto individual: `project:<slug>`. */
export function projectTag(slug: string): string {
  return `project:${slug}`;
}

/**
 * Perfil de `cacheLife` usado en todo el sitio publico.
 *
 * `'max'` significa "cachear indefinidamente hasta que alguien invalide el tag".
 * Es lo correcto aqui: el contenido solo cambia cuando el dueno guarda en el
 * panel, y ese guardado invalida el tag de forma explicita. La red de seguridad
 * temporal vive en `export const revalidate` de cada ruta publica.
 */
export const CACHE_PROFILE = 'max' as const;
