import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { prisma } from '@/lib/db';
import { SINGLETON_ID } from '@/lib/constants';

/**
 * Lecturas de la configuracion del sitio. Cacheadas y etiquetadas con el tag
 * `settings` (ADR-001 §9.2): el panel invalida ese tag al guardar y la siguiente
 * request publica ya trae el valor nuevo, sin redeploy.
 */

const mediaSelect = {
  id: true,
  url: true,
  alt: true,
  width: true,
  height: true,
  mimeType: true,
} as const;

async function fetchSiteSettings() {
  return prisma.siteSettings.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      ogImage: { select: mediaSelect },
      favicon: { select: mediaSelect },
      cvAsset: { select: mediaSelect },
      navLinks: {
        where: { isVisible: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });
}

export type SiteSettingsWithMedia = Awaited<ReturnType<typeof fetchSiteSettings>>;

export const getSiteSettings = unstable_cache(
  fetchSiteSettings,
  ['site-settings'],
  // Tambien lleva el tag `media`: la configuracion referencia og:image, favicon
  // y CV, asi que reemplazar cualquiera de esos archivos debe refrescarla
  // (ADR-001 §9.2, regla "media + el tag de cada seccion que lo referencia").
  { tags: [CACHE_TAGS.settings, CACHE_TAGS.media] }
);

/** Lectura de la configuracion para el panel: sin cache. */
export async function getSiteSettingsParaPanel() {
  return prisma.siteSettings.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      ogImage: { select: mediaSelect },
      favicon: { select: mediaSelect },
      cvAsset: { select: mediaSelect },
      navLinks: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
    },
  });
}

export type SiteSettingsParaPanel = Awaited<ReturnType<typeof getSiteSettingsParaPanel>>;

/** Asset del CV vigente. Lo consume la ruta `/api/cv`. */
export const getCvAsset = unstable_cache(
  async () => {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: SINGLETON_ID },
      select: {
        cvAsset: { select: { id: true, url: true, mimeType: true, storageKey: true } },
      },
    });
    return settings?.cvAsset ?? null;
  },
  ['cv-asset'],
  { tags: [CACHE_TAGS.settings, CACHE_TAGS.media] }
);
