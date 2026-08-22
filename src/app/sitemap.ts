import type { MetadataRoute } from 'next';
import { getProyectos, getSlugsDeProyectosPublicados } from '@/server/queries/projects';
import { getSiteSettings } from '@/server/queries/site-settings';

/** Rutas fijas del sitio público, con su peso relativo. */
const RUTAS_ESTATICAS: { ruta: string; prioridad: number }[] = [
  { ruta: '', prioridad: 1 },
  { ruta: '/proyectos', prioridad: 0.9 },
  { ruta: '/experiencia', prioridad: 0.8 },
  { ruta: '/sobre-mi', prioridad: 0.7 },
  { ruta: '/skills', prioridad: 0.6 },
  { ruta: '/contacto', prioridad: 0.6 },
];

/**
 * `sitemap.xml` generado desde la base (QA-009: antes no existía).
 *
 * Incluye las rutas fijas más una entrada por proyecto publicado. Los slugs
 * salen de la misma consulta que alimenta `generateStaticParams`, así que el
 * sitemap no puede desincronizarse de las páginas que realmente existen: si un
 * proyecto se despublica desde el panel, desaparece de ambos a la vez.
 *
 * Con `maintenanceMode` activo se devuelve vacío, coherente con `robots.ts`.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();

  // Ver la nota de `robots.ts`: sin ajustes sembrados, la URL sale del entorno.
  const base = (settings?.canonicalUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(
    /\/$/,
    ''
  );

  if (settings?.maintenanceMode) return [];

  const [slugs, proyectos] = await Promise.all([
    getSlugsDeProyectosPublicados(),
    getProyectos(),
  ]);

  // `updatedAt` por slug, para no anunciar una fecha inventada en cada entrada.
  const actualizacionPorSlug = new Map(
    proyectos.map((proyecto) => [proyecto.slug, new Date(proyecto.updatedAt)])
  );

  const ahora = new Date();

  const estaticas: MetadataRoute.Sitemap = RUTAS_ESTATICAS.map(({ ruta, prioridad }) => ({
    url: `${base}${ruta}`,
    lastModified: ahora,
    changeFrequency: 'monthly',
    priority: prioridad,
  }));

  const detalles: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${base}/proyectos/${slug}`,
    lastModified: actualizacionPorSlug.get(slug) ?? ahora,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...estaticas, ...detalles];
}
