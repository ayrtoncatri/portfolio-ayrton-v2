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
import {
  skillCategorySchema,
  skillSchema,
  type SkillCategoryInput,
  type SkillInput,
} from '@/lib/schemas/skill';

/**
 * CRUD de Skills: categorias y habilidades (brief §5).
 *
 * Dos listas ordenables anidadas: las categorias entre si, y las skills dentro
 * de su categoria (docs/data-model.md §6, punto 2).
 */

export async function crearCategoriaDeSkills(
  entrada: SkillCategoryInput
): Promise<ActionResult<{ id: string }>> {
  return ejecutarAccion('crearCategoriaDeSkills', async () => {
    await requireAdmin();

    const validacion = validar(skillCategorySchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const id = await prisma.$transaction(async (tx) => {
      const agregado = await tx.skillCategory.aggregate({ _max: { order: true } });
      const creada = await tx.skillCategory.create({
        data: { ...datos, order: siguienteOrden(agregado._max.order) },
        select: { id: true },
      });
      return creada.id;
    });

    updateTag(CACHE_TAGS.skills);

    return exito({ id }, 'Categoría creada.');
  });
}

export async function actualizarCategoriaDeSkills(
  id: string,
  entrada: SkillCategoryInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('actualizarCategoriaDeSkills', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador de la categoría.');

    const validacion = validar(skillCategorySchema, entrada);
    if (!validacion.ok) return validacion.resultado;

    await prisma.skillCategory.update({ where: { id }, data: validacion.datos });

    updateTag(CACHE_TAGS.skills);

    return exito(null, 'Categoría guardada.');
  });
}

export async function eliminarCategoriaDeSkills(id: string): Promise<ActionResult<null>> {
  return ejecutarAccion('eliminarCategoriaDeSkills', async () => {
    await requireAdmin();

    const cantidad = await prisma.skill.count({ where: { categoryId: id } });

    // Borrado explicito, nunca silencioso: `Skill` cae por cascada, asi que se
    // avisa cuantas habilidades se llevaria por delante.
    if (cantidad > 0) {
      return fallo<null>(
        `Esta categoría tiene ${cantidad} habilidad(es). Muévelas o elimínalas antes de borrar la categoría.`
      );
    }

    await prisma.skillCategory.delete({ where: { id } });

    updateTag(CACHE_TAGS.skills);

    return exito(null, 'Categoría eliminada.');
  });
}

export async function reordenarCategoriasDeSkills(
  entrada: ReordenInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('reordenarCategoriasDeSkills', async () => {
    await requireAdmin();

    const validacion = validar(reordenSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const { ids } = validacion.datos;

    const total = await prisma.skillCategory.count();
    if (total !== ids.length) {
      return fallo<null>(
        'La lista cambió mientras reordenabas. Recarga la página e intenta de nuevo.'
      );
    }

    await reordenarEnTransaccion(ids, (id, order) =>
      prisma.skillCategory.update({ where: { id }, data: { order } })
    );

    updateTag(CACHE_TAGS.skills);

    return exito(null, 'Orden de categorías actualizado.');
  });
}

export async function crearSkill(
  entrada: SkillInput
): Promise<ActionResult<{ id: string }>> {
  return ejecutarAccion('crearSkill', async () => {
    await requireAdmin();

    const validacion = validar(skillSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({ iconAssetId: datos.iconAssetId });
    if (!medios.ok) {
      return fallo<{ id: string }>(medios.mensaje, {
        [medios.campo]: [medios.mensaje],
      });
    }

    const categoria = await prisma.skillCategory.findUnique({
      where: { id: datos.categoryId },
      select: { id: true },
    });
    if (!categoria) {
      return fallo<{ id: string }>('La categoría seleccionada ya no existe.', {
        categoryId: ['La categoría seleccionada ya no existe.'],
      });
    }

    const id = await prisma.$transaction(async (tx) => {
      const agregado = await tx.skill.aggregate({
        where: { categoryId: datos.categoryId },
        _max: { order: true },
      });
      const creada = await tx.skill.create({
        data: { ...datos, order: siguienteOrden(agregado._max.order) },
        select: { id: true },
      });
      return creada.id;
    });

    updateTag(CACHE_TAGS.skills);

    return exito({ id }, 'Habilidad creada.');
  });
}

export async function actualizarSkill(
  id: string,
  entrada: SkillInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('actualizarSkill', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador de la habilidad.');

    const validacion = validar(skillSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({ iconAssetId: datos.iconAssetId });
    if (!medios.ok) {
      return fallo<null>(medios.mensaje, { [medios.campo]: [medios.mensaje] });
    }

    const actual = await prisma.skill.findUnique({
      where: { id },
      select: { categoryId: true },
    });
    if (!actual) return fallo<null>('La habilidad ya no existe. Recarga la página.');

    await prisma.$transaction(async (tx) => {
      // Al cambiar de categoria la habilidad se manda al final de la nueva:
      // el `order` es unico DENTRO del padre, no global.
      const orden =
        actual.categoryId === datos.categoryId
          ? undefined
          : siguienteOrden(
              (
                await tx.skill.aggregate({
                  where: { categoryId: datos.categoryId },
                  _max: { order: true },
                })
              )._max.order
            );

      await tx.skill.update({
        where: { id },
        data: orden === undefined ? datos : { ...datos, order: orden },
      });
    });

    updateTag(CACHE_TAGS.skills);

    return exito(null, 'Habilidad guardada.');
  });
}

export async function eliminarSkill(id: string): Promise<ActionResult<null>> {
  return ejecutarAccion('eliminarSkill', async () => {
    await requireAdmin();

    await prisma.skill.delete({ where: { id } });

    updateTag(CACHE_TAGS.skills);

    return exito(null, 'Habilidad eliminada.');
  });
}

/** Reordena las habilidades DENTRO de una categoria. */
export async function reordenarSkills(
  categoryId: string,
  entrada: ReordenInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('reordenarSkills', async () => {
    await requireAdmin();

    if (!categoryId) return fallo<null>('Falta la categoría a reordenar.');

    const validacion = validar(reordenSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const { ids } = validacion.datos;

    const enLaCategoria = await prisma.skill.count({ where: { categoryId } });
    if (enLaCategoria !== ids.length) {
      return fallo<null>(
        'La lista cambió mientras reordenabas. Recarga la página e intenta de nuevo.'
      );
    }

    // El `where` incluye `categoryId`: reordenar una categoria jamas puede
    // tocar filas de otra, ni siquiera con ids manipulados desde el cliente.
    await reordenarEnTransaccion(ids, (id, order) =>
      prisma.skill.updateMany({ where: { id, categoryId }, data: { order } })
    );

    updateTag(CACHE_TAGS.skills);

    return exito(null, 'Orden de habilidades actualizado.');
  });
}
