import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { prisma } from '@/lib/db';
import { mediaSelect } from './shared';

async function fetchExperienciasPublicas() {
  return prisma.experience.findMany({
    where: { isPublished: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      logo: { select: mediaSelect },
      achievements: {
        where: { isVisible: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
      tags: {
        orderBy: { order: 'asc' },
        include: { tag: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}

export type ExperienciaPublica = Awaited<
  ReturnType<typeof fetchExperienciasPublicas>
>[number];

export const getExperiencias = unstable_cache(fetchExperienciasPublicas, ['experience'], {
  tags: [CACHE_TAGS.experience, CACHE_TAGS.media],
});

/** Listado del panel: incluye las despublicadas. */
export async function getExperienciasParaPanel() {
  return prisma.experience.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      logo: { select: mediaSelect },
      achievements: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
      tags: {
        orderBy: { order: 'asc' },
        include: { tag: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}

export type ExperienciaParaPanel = Awaited<
  ReturnType<typeof getExperienciasParaPanel>
>[number];

export async function getExperienciaPorId(id: string) {
  return prisma.experience.findUnique({
    where: { id },
    include: {
      logo: { select: mediaSelect },
      achievements: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
      tags: {
        orderBy: { order: 'asc' },
        include: { tag: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}
