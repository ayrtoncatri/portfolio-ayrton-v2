'use server';

import { updateTag } from 'next/cache';
import { verificarMediosExisten } from '@/lib/actions/media-refs';
import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import { requireAdmin } from '@/lib/auth';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { aboutSchema, type AboutInput } from '@/lib/schemas/about';

/** Server Action de "Sobre Mi". Mismo orden obligatorio que el resto. */
export async function guardarAbout(entrada: AboutInput): Promise<ActionResult<null>> {
  return ejecutarAccion('guardarAbout', async () => {
    const usuario = await requireAdmin();

    const validacion = validar(aboutSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({ photoId: datos.photoId });
    if (!medios.ok) {
      return fallo<null>(medios.mensaje, { [medios.campo]: [medios.mensaje] });
    }

    const camposDelSingleton = {
      heading: datos.heading,
      subheading: datos.subheading,
      introMarkdown: datos.introMarkdown,
      valuePropTitle: datos.valuePropTitle,
      valuePropMarkdown: datos.valuePropMarkdown,
      photoId: datos.photoId,
      ctaLabel: datos.ctaLabel,
      ctaHref: datos.ctaHref,
      isPublished: datos.isPublished,
      updatedById: usuario.id,
    };

    await prisma.$transaction(async (tx) => {
      await tx.aboutContent.upsert({
        where: { id: SINGLETON_ID },
        create: { id: SINGLETON_ID, ...camposDelSingleton },
        update: camposDelSingleton,
      });

      await tx.aboutHighlight.deleteMany({ where: { aboutId: SINGLETON_ID } });
      if (datos.highlights.length > 0) {
        await tx.aboutHighlight.createMany({
          data: datos.highlights.map((destacado, order) => ({
            aboutId: SINGLETON_ID,
            title: destacado.title,
            description: destacado.description,
            iconKey: destacado.iconKey,
            isVisible: destacado.isVisible,
            order,
          })),
        });
      }

      await tx.educationItem.deleteMany({ where: { aboutId: SINGLETON_ID } });
      if (datos.education.length > 0) {
        await tx.educationItem.createMany({
          data: datos.education.map((item, order) => ({
            aboutId: SINGLETON_ID,
            institution: item.institution,
            program: item.program,
            startYear: item.startYear,
            endYear: item.endYear,
            status: item.status,
            detail: item.detail,
            isVisible: item.isVisible,
            order,
          })),
        });
      }
    });

    updateTag(CACHE_TAGS.about);

    return exito(null, 'Sobre Mí guardado.');
  });
}
