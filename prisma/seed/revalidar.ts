import { CACHE_TAGS } from '@/lib/cache-tags';
import type { LogDelSeed } from './log';

/**
 * Invalida la caché del sitio publico despues del seed.
 *
 * El seed escribe directo en Postgres, fuera de cualquier request, asi que no
 * puede llamar `updateTag()` (esa API solo existe dentro de una Server Action).
 * Si hay un servidor escuchando, se le pide por HTTP que invalide los tags; si
 * no lo hay, se avisa al operador en vez de dejarlo con paginas viejas sin
 * saber por que.
 */
export async function revalidarSitioPublico(log: LogDelSeed): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const secreto = process.env.REVALIDATE_SECRET?.trim();

  if (!baseUrl || !secreto) {
    log.advertencia(
      'No se invalidó la caché del sitio público: falta NEXT_PUBLIC_SITE_URL o REVALIDATE_SECRET. ' +
        'Si el servidor estaba corriendo, reinícialo o borra .next/cache para ver los datos nuevos.'
    );
    return;
  }

  const url = new URL('/api/revalidate', baseUrl).toString();

  try {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-revalidate-secret': secreto,
      },
      body: JSON.stringify({ tags: Object.values(CACHE_TAGS) }),
      // Un servidor caido no debe colgar el seed.
      signal: AbortSignal.timeout(5000),
    });

    if (!respuesta.ok) {
      log.advertencia(
        `El endpoint de revalidación respondió ${respuesta.status}. El sitio público puede seguir mostrando datos viejos.`
      );
      return;
    }

    log.paso('Caché del sitio público invalidada.');
  } catch (error) {
    // No es un fallo del seed: lo normal es sembrar con el servidor apagado.
    log.advertencia(
      `No se pudo avisar a ${url} (${error instanceof Error ? error.message : String(error)}). ` +
        'Es lo esperado si el servidor no está corriendo; al arrancarlo verás los datos nuevos ' +
        'salvo que haya caché previa en .next/cache.'
    );
  }
}
