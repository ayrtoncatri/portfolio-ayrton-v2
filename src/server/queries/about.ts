import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { mediaSelect } from './shared';

async function fetchAboutPublico() {
  const about = await prisma.aboutContent.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      photo: { select: mediaSelect },
      highlights: {
        where: { isVisible: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
      education: {
        where: { isVisible: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });

  if (!about || !about.isPublished) return null;
  return about;
}

export type AboutPublico = Awaited<ReturnType<typeof fetchAboutPublico>>;

export const getAbout = unstable_cache(fetchAboutPublico, ['about'], {
  tags: [CACHE_TAGS.about, CACHE_TAGS.media],
});

export async function getAboutParaPanel() {
  return prisma.aboutContent.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      photo: { select: mediaSelect },
      highlights: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
      education: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
    },
  });
}

export type AboutParaPanel = Awaited<ReturnType<typeof getAboutParaPanel>>;
