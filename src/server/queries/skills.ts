import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { prisma } from '@/lib/db';
import { mediaSelect } from './shared';

async function fetchSkillsPublicas() {
  return prisma.skillCategory.findMany({
    where: { isPublished: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      skills: {
        where: { isPublished: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
        include: { iconAsset: { select: mediaSelect } },
      },
    },
  });
}

export type CategoriaDeSkillsPublica = Awaited<
  ReturnType<typeof fetchSkillsPublicas>
>[number];

export const getSkills = unstable_cache(fetchSkillsPublicas, ['skills'], {
  tags: [CACHE_TAGS.skills, CACHE_TAGS.media],
});

export async function getSkillsParaPanel() {
  return prisma.skillCategory.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      skills: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
        include: { iconAsset: { select: mediaSelect } },
      },
    },
  });
}

export type CategoriaDeSkillsParaPanel = Awaited<
  ReturnType<typeof getSkillsParaPanel>
>[number];

export async function getCategoriaDeSkillsPorId(id: string) {
  return prisma.skillCategory.findUnique({
    where: { id },
    include: { skills: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] } },
  });
}

export async function getSkillPorId(id: string) {
  return prisma.skill.findUnique({ where: { id } });
}
