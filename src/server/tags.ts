import type { Prisma } from '@/generated/prisma/client';
import { slugify } from '@/lib/schemas/common';

/**
 * Vocabulario compartido de tecnologias (docs/data-model.md §3.7).
 *
 * El panel escribe tags como texto libre ("Next.js", "SQL Server"). Aqui se
 * normalizan a un slug y se resuelven con `upsert`, de modo que dos secciones
 * que escriben "Next.js" y "next js" terminen apuntando a la MISMA fila.
 */

type ClienteDeTransaccion = Prisma.TransactionClient;

/** Quita duplicados conservando el primer nombre escrito y el orden recibido. */
function normalizarNombres(nombres: readonly string[]): { name: string; slug: string }[] {
  const vistos = new Set<string>();
  const salida: { name: string; slug: string }[] = [];

  for (const nombre of nombres) {
    const limpio = nombre.trim();
    if (!limpio) continue;

    const slug = slugify(limpio);
    if (!slug || vistos.has(slug)) continue;

    vistos.add(slug);
    salida.push({ name: limpio, slug });
  }

  return salida;
}

async function resolverIdsDeTags(
  tx: ClienteDeTransaccion,
  nombres: readonly string[]
): Promise<string[]> {
  const normalizados = normalizarNombres(nombres);
  const ids: string[] = [];

  for (const { name, slug } of normalizados) {
    const tag = await tx.tag.upsert({
      where: { slug },
      // No se pisa el nombre existente: si ya hay una fila "Next.js" y alguien
      // escribe "next.js", gana la que ya estaba. El slug es la identidad.
      update: {},
      create: { name, slug },
      select: { id: true },
    });
    ids.push(tag.id);
  }

  return ids;
}

/** Reemplaza por completo los tags de un proyecto, respetando el orden recibido. */
export async function sincronizarTagsDeProyecto(
  tx: ClienteDeTransaccion,
  projectId: string,
  nombres: readonly string[]
): Promise<void> {
  const ids = await resolverIdsDeTags(tx, nombres);

  await tx.projectTag.deleteMany({ where: { projectId } });

  if (ids.length === 0) return;

  await tx.projectTag.createMany({
    data: ids.map((tagId, order) => ({ projectId, tagId, order })),
  });
}

/** Reemplaza por completo los tags de una experiencia, respetando el orden. */
export async function sincronizarTagsDeExperiencia(
  tx: ClienteDeTransaccion,
  experienceId: string,
  nombres: readonly string[]
): Promise<void> {
  const ids = await resolverIdsDeTags(tx, nombres);

  await tx.experienceTag.deleteMany({ where: { experienceId } });

  if (ids.length === 0) return;

  await tx.experienceTag.createMany({
    data: ids.map((tagId, order) => ({ experienceId, tagId, order })),
  });
}
