import { unstable_cache } from 'next/cache';
import type { Prisma } from '@/generated/prisma/client';
import { CACHE_TAGS, projectTag } from '@/lib/cache-tags';
import { prisma } from '@/lib/db';
import { mediaSelect } from './shared';

const includeProyecto = {
  coverImage: { select: mediaSelect },
  ogImage: { select: mediaSelect },
  images: {
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: { media: { select: mediaSelect } },
  },
  tags: {
    orderBy: { order: 'asc' },
    include: { tag: { select: { id: true, name: true, slug: true } } },
  },
} satisfies Prisma.ProjectInclude;

async function fetchProyectosPublicos() {
  return prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      coverImage: { select: mediaSelect },
      tags: {
        orderBy: { order: 'asc' },
        include: { tag: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}

export type ProyectoPublico = Awaited<ReturnType<typeof fetchProyectosPublicos>>[number];

export const getProyectos = unstable_cache(fetchProyectosPublicos, ['projects'], {
  tags: [CACHE_TAGS.projects, CACHE_TAGS.media],
});

/**
 * Detalle publico por slug. Se cachea con su tag individual `project:<slug>`
 * ademas del tag de coleccion, tal como fija el ADR §9.2.
 */
export function getProyectoPorSlug(slug: string) {
  return unstable_cache(
    async () => {
      const proyecto = await prisma.project.findUnique({
        where: { slug },
        include: includeProyecto,
      });

      if (!proyecto || !proyecto.isPublished) return null;
      return {
        ...proyecto,
        images: proyecto.images.filter((imagen) => imagen.isVisible),
      };
    },
    ['project-by-slug', slug],
    { tags: [CACHE_TAGS.projects, projectTag(slug), CACHE_TAGS.media] }
  )();
}

/** Slugs publicados. Lo consume `generateStaticParams` de `/proyectos/[slug]`. */
export const getSlugsDeProyectosPublicados = unstable_cache(
  async () => {
    const filas = await prisma.project.findMany({
      where: { isPublished: true },
      select: { slug: true },
      orderBy: { order: 'asc' },
    });
    return filas.map((fila) => fila.slug);
  },
  ['project-slugs'],
  { tags: [CACHE_TAGS.projects] }
);

export async function getProyectosParaPanel() {
  return prisma.project.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      coverImage: { select: mediaSelect },
      tags: {
        orderBy: { order: 'asc' },
        include: { tag: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}

export type ProyectoParaPanel = Awaited<ReturnType<typeof getProyectosParaPanel>>[number];

export async function getProyectoPorId(id: string) {
  return prisma.project.findUnique({ where: { id }, include: includeProyecto });
}
