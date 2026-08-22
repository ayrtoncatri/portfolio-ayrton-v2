import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/server/queries/site-settings';

/**
 * `robots.txt` generado desde la base (QA-009: antes no existía).
 *
 * Dos decisiones que no son obvias:
 *
 *  - `/admin` y `/api` van bloqueados. No es una medida de seguridad —la
 *    protección real vive en el proxy y en `requireAdmin()`— sino de higiene:
 *    no tiene sentido gastar presupuesto de rastreo en pantallas que siempre
 *    responden con una redirección al login.
 *  - Con `maintenanceMode` activo se bloquea el sitio entero. Publicar un sitio
 *    en mantenimiento e indexarlo es peor que no publicarlo: los buscadores se
 *    quedan con esa versión durante días.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();

  // La base puede no estar sembrada todavia (primer arranque). Sin ajustes no
  // inventamos una URL: caemos a la variable de entorno, que siempre existe.
  const base = (settings?.canonicalUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(
    /\/$/,
    ''
  );

  if (settings?.maintenanceMode) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
