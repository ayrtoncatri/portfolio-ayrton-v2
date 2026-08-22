'use server';

import { updateTag } from 'next/cache';
import { verificarMediosExisten } from '@/lib/actions/media-refs';
import { reordenarEnTransaccion, siguienteOrden } from '@/lib/actions/ordering';
import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import { requireAdmin } from '@/lib/auth';
import { CACHE_TAGS, projectTag } from '@/lib/cache-tags';
import { prisma } from '@/lib/db';
import { reordenSchema, type ReordenInput } from '@/lib/schemas/common';
import { projectSchema, type ProjectInput } from '@/lib/schemas/project';
import { sincronizarTagsDeProyecto } from '@/server/tags';

/**
 * CRUD de Proyectos (lista ordenable, brief §5).
 *
 * Invalidacion segun ADR-001 §9.2: siempre `projects`, mas `project:<slug>` —
 * y tambien el slug ANTERIOR cuando cambia, o la pagina vieja quedaria cacheada
 * apuntando a contenido que ya no existe.
 */

type DatosValidados = ReturnType<typeof projectSchema.parse>;

function camposDeProyecto(datos: DatosValidados, updatedById: string) {
  return {
    title: datos.title,
    slug: datos.slug,
    category: datos.category,
    role: datos.role,
    client: datos.client,
    year: datos.year,
    summary: datos.summary,
    description: datos.description,
    contentMarkdown: datos.contentMarkdown,
    demoUrl: datos.demoUrl,
    repoUrl: datos.repoUrl,
    coverImageId: datos.coverImageId,
    ogImageId: datos.ogImageId,
    seoTitle: datos.seoTitle,
    seoDescription: datos.seoDescription,
    isFeatured: datos.isFeatured,
    isPublished: datos.isPublished,
    publishedAt: datos.isPublished ? new Date() : null,
    updatedById,
  };
}

export async function crearProyecto(
  entrada: ProjectInput
): Promise<ActionResult<{ id: string; slug: string }>> {
  return ejecutarAccion('crearProyecto', async () => {
    const usuario = await requireAdmin();

    const validacion = validar(projectSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({
      coverImageId: datos.coverImageId,
      ogImageId: datos.ogImageId,
      ...Object.fromEntries(
        datos.images.map((imagen, indice) => [`images.${indice}.mediaId`, imagen.mediaId])
      ),
    });
    if (!medios.ok) {
      return fallo<{ id: string; slug: string }>(medios.mensaje, {
        [medios.campo]: [medios.mensaje],
      });
    }

    const creado = await prisma.$transaction(async (tx) => {
      const agregado = await tx.project.aggregate({ _max: { order: true } });

      const proyecto = await tx.project.create({
        data: {
          ...camposDeProyecto(datos, usuario.id),
          order: siguienteOrden(agregado._max.order),
          images: {
            create: datos.images.map((imagen, order) => ({
              mediaId: imagen.mediaId,
              altOverride: imagen.altOverride,
              caption: imagen.caption,
              isVisible: imagen.isVisible,
              order,
            })),
          },
        },
        select: { id: true, slug: true },
      });

      await sincronizarTagsDeProyecto(tx, proyecto.id, datos.tags);
      return proyecto;
    });

    updateTag(CACHE_TAGS.projects);
    updateTag(projectTag(creado.slug));

    return exito(creado, 'Proyecto creado.');
  });
}

export async function actualizarProyecto(
  id: string,
  entrada: ProjectInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('actualizarProyecto', async () => {
    const usuario = await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador del proyecto.');

    const validacion = validar(projectSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const anterior = await prisma.project.findUnique({
      where: { id },
      select: { slug: true, publishedAt: true },
    });

    if (!anterior) {
      return fallo<null>('El proyecto ya no existe. Recarga la página.');
    }

    const medios = await verificarMediosExisten({
      coverImageId: datos.coverImageId,
      ogImageId: datos.ogImageId,
      ...Object.fromEntries(
        datos.images.map((imagen, indice) => [`images.${indice}.mediaId`, imagen.mediaId])
      ),
    });
    if (!medios.ok) {
      return fallo<null>(medios.mensaje, { [medios.campo]: [medios.mensaje] });
    }

    await prisma.$transaction(async (tx) => {
      const campos = camposDeProyecto(datos, usuario.id);

      await tx.project.update({
        where: { id },
        data: {
          ...campos,
          // No se pisa la fecha de publicacion original si ya existia.
          publishedAt: datos.isPublished ? (anterior.publishedAt ?? new Date()) : null,
        },
      });

      await tx.projectImage.deleteMany({ where: { projectId: id } });
      if (datos.images.length > 0) {
        await tx.projectImage.createMany({
          data: datos.images.map((imagen, order) => ({
            projectId: id,
            mediaId: imagen.mediaId,
            altOverride: imagen.altOverride,
            caption: imagen.caption,
            isVisible: imagen.isVisible,
            order,
          })),
        });
      }

      await sincronizarTagsDeProyecto(tx, id, datos.tags);
    });

    updateTag(CACHE_TAGS.projects);
    updateTag(projectTag(datos.slug));
    if (anterior.slug !== datos.slug) {
      updateTag(projectTag(anterior.slug));
    }

    return exito(null, 'Proyecto guardado.');
  });
}

export async function eliminarProyecto(id: string): Promise<ActionResult<null>> {
  return ejecutarAccion('eliminarProyecto', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador del proyecto.');

    const proyecto = await prisma.project.delete({
      where: { id },
      select: { slug: true },
    });

    updateTag(CACHE_TAGS.projects);
    updateTag(projectTag(proyecto.slug));

    return exito(null, 'Proyecto eliminado.');
  });
}

export async function alternarPublicacionDeProyecto(
  id: string,
  isPublished: boolean
): Promise<ActionResult<null>> {
  return ejecutarAccion('alternarPublicacionDeProyecto', async () => {
    const usuario = await requireAdmin();

    const proyecto = await prisma.project.findUnique({
      where: { id },
      select: { slug: true, coverImageId: true, publishedAt: true },
    });

    if (!proyecto) return fallo<null>('El proyecto ya no existe.');

    // Misma regla que el esquema Zod: no se publica sin portada.
    if (isPublished && !proyecto.coverImageId) {
      return fallo<null>('Para publicar un proyecto necesitas una imagen de portada.');
    }

    await prisma.project.update({
      where: { id },
      data: {
        isPublished,
        publishedAt: isPublished ? (proyecto.publishedAt ?? new Date()) : null,
        updatedById: usuario.id,
      },
    });

    updateTag(CACHE_TAGS.projects);
    updateTag(projectTag(proyecto.slug));

    return exito(null, isPublished ? 'Proyecto publicado.' : 'Proyecto despublicado.');
  });
}

export async function reordenarProyectos(
  entrada: ReordenInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('reordenarProyectos', async () => {
    await requireAdmin();

    const validacion = validar(reordenSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const { ids } = validacion.datos;

    const total = await prisma.project.count();
    if (total !== ids.length) {
      return fallo<null>(
        'La lista cambió mientras reordenabas. Recarga la página e intenta de nuevo.'
      );
    }

    await reordenarEnTransaccion(ids, (id, order) =>
      prisma.project.update({ where: { id }, data: { order } })
    );

    updateTag(CACHE_TAGS.projects);

    return exito(null, 'Orden actualizado.');
  });
}
