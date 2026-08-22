import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { mediaSelect } from './shared';

/**
 * Lecturas del Hero. La version publica filtra por `isPublished` / `isVisible`;
 * la de administracion no filtra nada (docs/data-model.md §10, punto 3).
 */

async function fetchHeroPublico() {
  const hero = await prisma.heroContent.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      backgroundImage: { select: mediaSelect },
      ctas: {
        where: { isVisible: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });

  if (!hero || !hero.isPublished) return null;
  return hero;
}

export type HeroPublico = Awaited<ReturnType<typeof fetchHeroPublico>>;

export const getHero = unstable_cache(fetchHeroPublico, ['hero'], {
  tags: [CACHE_TAGS.hero, CACHE_TAGS.media],
});

/** Lectura para el panel: sin cache y sin filtros de publicacion. */
export async function getHeroParaPanel() {
  return prisma.heroContent.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      backgroundImage: { select: mediaSelect },
      ctas: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
    },
  });
}

export type HeroParaPanel = Awaited<ReturnType<typeof getHeroParaPanel>>;
