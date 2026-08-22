import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { getSession } from '@/lib/auth';
import { CACHE_TAGS } from '@/lib/cache-tags';

/**
 * Invalidacion de caché FUERA de una Server Action (ADR-001 §9.2).
 *
 * Las Server Actions del panel usan `updateTag()`, que solo existe dentro de una
 * accion. Pero hay escrituras que ocurren sin request: el `pnpm db:seed`, una
 * migracion de datos o un script de mantenimiento escriben directo en Postgres
 * y la caché no se entera. Sin este endpoint, el sitio publico seguiria
 * sirviendo el HTML viejo hasta que expire la red de seguridad de 1 hora.
 *
 * Dos formas de autorizarse, ninguna abierta:
 *  - cabecera `x-revalidate-secret` igual a `REVALIDATE_SECRET`, o
 *  - una sesion de administrador valida.
 *
 * Si `REVALIDATE_SECRET` no esta definida, la via del secreto queda desactivada:
 * nunca hay un caso en que el endpoint sea publico.
 */
export const dynamic = 'force-dynamic';

const TODOS_LOS_TAGS = Object.values(CACHE_TAGS);

export async function POST(request: NextRequest): Promise<NextResponse> {
  const secretoEsperado = process.env.REVALIDATE_SECRET;
  const secretoRecibido = request.headers.get('x-revalidate-secret');

  const autorizadoPorSecreto =
    typeof secretoEsperado === 'string' &&
    secretoEsperado.length > 0 &&
    secretoRecibido === secretoEsperado;

  let autorizado = autorizadoPorSecreto;

  if (!autorizado) {
    const sesion = await getSession();
    autorizado = Boolean(sesion?.user?.id);
  }

  if (!autorizado) {
    return NextResponse.json(
      {
        error:
          'No autorizado. Envía la cabecera x-revalidate-secret con el valor de REVALIDATE_SECRET, o inicia sesión en el panel.',
      },
      { status: 401 }
    );
  }

  // Se aceptan tags concretos; sin cuerpo se invalida todo el contrato de §9.2.
  let tags: string[] = TODOS_LOS_TAGS;

  const cuerpo: unknown = await request.json().catch(() => null);

  if (cuerpo && typeof cuerpo === 'object' && 'tags' in cuerpo) {
    const solicitados = (cuerpo as { tags: unknown }).tags;

    if (!Array.isArray(solicitados) || solicitados.some((t) => typeof t !== 'string')) {
      return NextResponse.json(
        { error: 'El campo "tags" debe ser un arreglo de strings.' },
        { status: 400 }
      );
    }

    tags = solicitados as string[];
  }

  for (const tag of tags) {
    // Siempre con el segundo argumento: la forma de un solo argumento esta
    // deprecada en Next 16 (ADR-001 §9.2).
    //
    // OJO: el perfil NO puede ser `'max'`. Verificado leyendo
    // `next/dist/server/revalidation-utils.js`: el perfil se traduce a
    // `{ expire: cacheLife.expire }` y el `expire` de `'max'` es "nunca", asi
    // que `revalidateTag(tag, 'max')` deja las entradas intactas. Un perfil
    // inline con `expire: 0` es lo que produce la caducidad inmediata que
    // necesita este endpoint (es el equivalente de `updateTag` fuera de una
    // Server Action).
    revalidateTag(tag, { expire: 0 });
  }

  return NextResponse.json({ ok: true, tags });
}
