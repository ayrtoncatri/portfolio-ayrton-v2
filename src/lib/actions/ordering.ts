import type { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/db';

/**
 * Contrato de reordenamiento (docs/data-model.md §6, punto 5).
 *
 * El panel envia el array COMPLETO de ids en el orden deseado. Aqui se
 * reescriben todas las filas a `0..n-1` dentro de UNA sola transaccion: o se
 * aplica el orden entero o no se aplica nada. Es O(n) con n < 50.
 */
export async function reordenarEnTransaccion(
  ids: readonly string[],
  construirUpdate: (id: string, order: number) => Prisma.PrismaPromise<unknown>
): Promise<void> {
  await prisma.$transaction(ids.map((id, indice) => construirUpdate(id, indice)));
}

/**
 * Siguiente `order` disponible dentro del padre (docs/data-model.md §6, punto 4).
 * Se calcula con `max(order) + 1`; una lista vacia arranca en 0.
 */
export function siguienteOrden(maximoActual: number | null | undefined): number {
  return typeof maximoActual === 'number' ? maximoActual + 1 : 0;
}
