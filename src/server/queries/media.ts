import type { MediaFolder } from '@/lib/constants';
import { prisma } from '@/lib/db';

/**
 * Consultas del gestor de medios. Todas son de panel: no se cachean, porque
 * `/admin` es dinamico y `no-store` (ADR-001 §9.2).
 */
export async function getMedios(filtro?: {
  kind?: 'IMAGE' | 'DOCUMENT';
  folder?: MediaFolder;
  limite?: number;
}) {
  return prisma.mediaAsset.findMany({
    where: {
      ...(filtro?.kind ? { kind: filtro.kind } : {}),
      ...(filtro?.folder ? { folder: filtro.folder } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: filtro?.limite ?? 200,
  });
}

export type Medio = Awaited<ReturnType<typeof getMedios>>[number];

export async function getMedioPorId(id: string) {
  return prisma.mediaAsset.findUnique({ where: { id } });
}

/**
 * Cuenta cuantas entidades referencian un medio.
 * `docs/data-model.md` §10 punto 8 exige mostrarlo ANTES de permitir el borrado.
 */
export async function contarReferenciasDeMedio(id: string) {
  const [
    hero,
    sobreMi,
    experiencias,
    portadasDeProyecto,
    ogDeProyectos,
    galeriasDeProyecto,
    skills,
    ogDelSitio,
    favicon,
    cv,
  ] = await Promise.all([
    prisma.heroContent.count({ where: { backgroundImageId: id } }),
    prisma.aboutContent.count({ where: { photoId: id } }),
    prisma.experience.count({ where: { logoId: id } }),
    prisma.project.count({ where: { coverImageId: id } }),
    prisma.project.count({ where: { ogImageId: id } }),
    prisma.projectImage.count({ where: { mediaId: id } }),
    prisma.skill.count({ where: { iconAssetId: id } }),
    prisma.siteSettings.count({ where: { ogImageId: id } }),
    prisma.siteSettings.count({ where: { faviconId: id } }),
    prisma.siteSettings.count({ where: { cvAssetId: id } }),
  ]);

  const detalle = {
    hero,
    sobreMi,
    experiencias,
    portadasDeProyecto,
    ogDeProyectos,
    galeriasDeProyecto,
    skills,
    ogDelSitio,
    favicon,
    cv,
  };

  const total = Object.values(detalle).reduce((suma, valor) => suma + valor, 0);

  return { total, detalle };
}
