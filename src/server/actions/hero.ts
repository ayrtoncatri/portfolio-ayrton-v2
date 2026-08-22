'use server';

import { updateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { verificarMediosExisten } from '@/lib/actions/media-refs';
import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import { heroSchema, type HeroInput } from '@/lib/schemas/hero';

/**
 * Server Action del Hero.
 *
 * Orden obligatorio, sin excepciones (ADR-001 §10.1):
 *   requireAdmin() -> schema.parse() -> escritura -> updateTag()
 *
 * `requireAdmin()` se revalida aqui aunque `proxy.ts` ya proteja la navegacion:
 * una Server Action se puede invocar por POST directo sin pasar por el proxy.
 */
export async function guardarHero(entrada: HeroInput): Promise<ActionResult<null>> {
  return ejecutarAccion('guardarHero', async () => {
    const usuario = await requireAdmin();

    const validacion = validar(heroSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({
      backgroundImageId: datos.backgroundImageId,
    });
    if (!medios.ok) {
      return fallo<null>(medios.mensaje, { [medios.campo]: [medios.mensaje] });
    }

    const camposDelSingleton = {
      eyebrow: datos.eyebrow,
      title: datos.title,
      subtitle: datos.subtitle,
      shortDescription: datos.shortDescription,
      location: datos.location,
      backgroundImageId: datos.backgroundImageId,
      overlayOpacity: datos.overlayOpacity,
      isPublished: datos.isPublished,
      updatedById: usuario.id,
    };

    await prisma.$transaction(async (tx) => {
      await tx.heroContent.upsert({
        where: { id: SINGLETON_ID },
        create: { id: SINGLETON_ID, ...camposDelSingleton },
        update: camposDelSingleton,
      });

      // Los CTA son sub-elementos sin referencias externas: se reemplazan en
      // bloque. Asi el orden del formulario es el orden final, sin diffs.
      await tx.heroCta.deleteMany({ where: { heroId: SINGLETON_ID } });

      if (datos.ctas.length > 0) {
        await tx.heroCta.createMany({
          data: datos.ctas.map((cta, order) => ({
            heroId: SINGLETON_ID,
            label: cta.label,
            href: cta.href,
            variant: cta.variant,
            isDownload: cta.isDownload,
            opensInNewTab: cta.opensInNewTab,
            isVisible: cta.isVisible,
            order,
          })),
        });
      }
    });

    updateTag(CACHE_TAGS.hero);

    return exito(null, 'Hero guardado.');
  });
}
