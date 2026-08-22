import { prisma } from '@/lib/db';

/**
 * Comprueba que los ids de medios referenciados por un formulario existan
 * ANTES de escribir.
 *
 * Sin esto, un id obsoleto produciria un error de clave foranea de Postgres
 * (P2003) cuyo mensaje no le dice nada al dueno. Aqui se traduce a un mensaje
 * accionable y se apunta al campo exacto del formulario.
 */
export async function verificarMediosExisten(
  referencias: Record<string, string | null>
): Promise<{ ok: true } | { ok: false; campo: string; mensaje: string }> {
  const entradas = Object.entries(referencias).filter(
    (entrada): entrada is [string, string] => typeof entrada[1] === 'string'
  );

  if (entradas.length === 0) return { ok: true };

  const ids = [...new Set(entradas.map(([, id]) => id))];

  const encontrados = await prisma.mediaAsset.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });

  const existentes = new Set(encontrados.map((fila) => fila.id));

  for (const [campo, id] of entradas) {
    if (!existentes.has(id)) {
      return {
        ok: false,
        campo,
        mensaje: 'El archivo seleccionado ya no existe. Elige otro.',
      };
    }
  }

  return { ok: true };
}
