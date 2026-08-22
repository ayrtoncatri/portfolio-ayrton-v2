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
import { siteSettingsSchema, type SiteSettingsInput } from '@/lib/schemas/site-settings';

/**
 * Server Action de Configuracion del sitio (SEO, tema, CV, navegacion).
 *
 * Invalida `settings` Y `hero` (ADR-001 §9.2): el CTA "Descargar CV" del hero
 * se resuelve contra `SiteSettings.cvAsset`, asi que cambiar el CV o su
 * etiqueta tiene que refrescar tambien la portada.
 */
export async function guardarConfiguracionDelSitio(
  entrada: SiteSettingsInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('guardarConfiguracionDelSitio', async () => {
    const usuario = await requireAdmin();

    const validacion = validar(siteSettingsSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const medios = await verificarMediosExisten({
      ogImageId: datos.ogImageId,
      faviconId: datos.faviconId,
      cvAssetId: datos.cvAssetId,
    });
    if (!medios.ok) {
      return fallo<null>(medios.mensaje, { [medios.campo]: [medios.mensaje] });
    }

    const anterior = await prisma.siteSettings.findUnique({
      where: { id: SINGLETON_ID },
      select: { cvAssetId: true, cvUpdatedAt: true },
    });

    const cvCambio = anterior?.cvAssetId !== datos.cvAssetId;

    const camposDelSingleton = {
      siteName: datos.siteName,
      defaultTitle: datos.defaultTitle,
      titleTemplate: datos.titleTemplate,
      defaultDescription: datos.defaultDescription,
      keywords: datos.keywords,
      canonicalUrl: datos.canonicalUrl,
      locale: datos.locale,
      ogImageId: datos.ogImageId,
      faviconId: datos.faviconId,
      cvAssetId: datos.cvAssetId,
      cvLabel: datos.cvLabel,
      cvUpdatedAt: cvCambio
        ? datos.cvAssetId
          ? new Date()
          : null
        : (anterior?.cvUpdatedAt ?? null),
      themeColor: datos.themeColor,
      accentCool: datos.accentCool,
      accentWarm: datos.accentWarm,
      analyticsProvider: datos.analyticsProvider,
      analyticsId: datos.analyticsId,
      maintenanceMode: datos.maintenanceMode,
      updatedById: usuario.id,
    };

    await prisma.$transaction(async (tx) => {
      await tx.siteSettings.upsert({
        where: { id: SINGLETON_ID },
        create: { id: SINGLETON_ID, ...camposDelSingleton },
        update: camposDelSingleton,
      });

      await tx.navLink.deleteMany({ where: { settingsId: SINGLETON_ID } });

      if (datos.navLinks.length > 0) {
        await tx.navLink.createMany({
          data: datos.navLinks.map((enlace, order) => ({
            settingsId: SINGLETON_ID,
            label: enlace.label,
            href: enlace.href,
            isVisible: enlace.isVisible,
            opensInNewTab: enlace.opensInNewTab,
            order,
          })),
        });
      }
    });

    updateTag(CACHE_TAGS.settings);
    updateTag(CACHE_TAGS.hero);

    return exito(null, 'Configuración guardada.');
  });
}
