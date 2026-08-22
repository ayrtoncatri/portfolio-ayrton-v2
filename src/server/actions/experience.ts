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
import { CACHE_TAGS } from '@/lib/cache-tags';
import { prisma } from '@/lib/db';
import { reordenSchema, type ReordenInput } from '@/lib/schemas/common';
import { experienceSchema, type ExperienceInput } from '@/lib/schemas/experience';
import { sincronizarTagsDeExperiencia } from '@/server/tags';

/**
 * CRUD de Experiencia (lista ordenable, brief §5).
 *
 * Cada accion: requireAdmin -> Zod -> transaccion -> updateTag('experience').
 */

type DatosValidados = ReturnType<typeof experienceSchema.parse>;

function camposDeExperiencia(datos: DatosValidados, updatedById: string) {
  return {
    company: datos.company,
    role: datos.role,
    employmentType: datos.employmentType,
    location: datos.location,
    startDate: datos.startDate,
    endDate: datos.endDate,
    isCurrent: datos.isCurrent,
    periodLabel: datos.periodLabel,
    summary: datos.summary,
    companyUrl: datos.companyUrl,
    logoId: datos.logoId,
    isPublished: datos.isPublished,
    updatedById,
  };
}

export async function crearExperiencia(
  entrada: ExperienceInput
): Promise<ActionResult<{ id: string }>> {
  return ejecutarAccion('crearExperiencia', async () => {
    const usuario = await requireAdmin();

    const validacion = validar(experienceSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({ logoId: datos.logoId });
    if (!medios.ok) {
      return fallo<{ id: string }>(medios.mensaje, {
        [medios.campo]: [medios.mensaje],
      });
    }

    const id = await prisma.$transaction(async (tx) => {
      // `order` se calcula DENTRO de la transaccion (docs/data-model.md §6.4).
      const agregado = await tx.experience.aggregate({ _max: { order: true } });

      const creada = await tx.experience.create({
        data: {
          ...camposDeExperiencia(datos, usuario.id),
          order: siguienteOrden(agregado._max.order),
          achievements: {
            create: datos.achievements.map((logro, order) => ({
              text: logro.text,
              isVisible: logro.isVisible,
              order,
            })),
          },
        },
        select: { id: true },
      });

      await sincronizarTagsDeExperiencia(tx, creada.id, datos.tags);
      return creada.id;
    });

    updateTag(CACHE_TAGS.experience);

    return exito({ id }, 'Experiencia creada.');
  });
}

export async function actualizarExperiencia(
  id: string,
  entrada: ExperienceInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('actualizarExperiencia', async () => {
    const usuario = await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador de la experiencia.');

    const validacion = validar(experienceSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({ logoId: datos.logoId });
    if (!medios.ok) {
      return fallo<null>(medios.mensaje, { [medios.campo]: [medios.mensaje] });
    }

    await prisma.$transaction(async (tx) => {
      await tx.experience.update({
        where: { id },
        data: camposDeExperiencia(datos, usuario.id),
      });

      await tx.experienceAchievement.deleteMany({ where: { experienceId: id } });
      if (datos.achievements.length > 0) {
        await tx.experienceAchievement.createMany({
          data: datos.achievements.map((logro, order) => ({
            experienceId: id,
            text: logro.text,
            isVisible: logro.isVisible,
            order,
          })),
        });
      }

      await sincronizarTagsDeExperiencia(tx, id, datos.tags);
    });

    updateTag(CACHE_TAGS.experience);

    return exito(null, 'Experiencia guardada.');
  });
}

export async function eliminarExperiencia(id: string): Promise<ActionResult<null>> {
  return ejecutarAccion('eliminarExperiencia', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador de la experiencia.');

    // Logros y tags caen por `onDelete: Cascade` (docs/data-model.md §1).
    await prisma.experience.delete({ where: { id } });

    updateTag(CACHE_TAGS.experience);

    return exito(null, 'Experiencia eliminada.');
  });
}

export async function alternarPublicacionDeExperiencia(
  id: string,
  isPublished: boolean
): Promise<ActionResult<null>> {
  return ejecutarAccion('alternarPublicacionDeExperiencia', async () => {
    const usuario = await requireAdmin();

    await prisma.experience.update({
      where: { id },
      data: { isPublished, updatedById: usuario.id },
    });

    updateTag(CACHE_TAGS.experience);

    return exito(
      null,
      isPublished ? 'Experiencia publicada.' : 'Experiencia despublicada.'
    );
  });
}

/**
 * Reordenamiento transaccional (docs/data-model.md §6, punto 5).
 * Se exige el array COMPLETO: si faltan ids, se rechaza para no dejar huecos.
 */
export async function reordenarExperiencias(
  entrada: ReordenInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('reordenarExperiencias', async () => {
    await requireAdmin();

    const validacion = validar(reordenSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const { ids } = validacion.datos;

    const total = await prisma.experience.count();
    if (total !== ids.length) {
      return fallo<null>(
        'La lista cambió mientras reordenabas. Recarga la página e intenta de nuevo.'
      );
    }

    await reordenarEnTransaccion(ids, (id, order) =>
      prisma.experience.update({ where: { id }, data: { order } })
    );

    updateTag(CACHE_TAGS.experience);

    return exito(null, 'Orden actualizado.');
  });
}
