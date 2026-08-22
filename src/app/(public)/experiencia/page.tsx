import type { Metadata } from 'next';
import { ListaDeExperiencias } from '@/components/public/bloques';
import { EnlaceAccion } from '@/components/public/enlace-accion';
import { PageHeader, SeccionDeListado } from '@/components/public/section';
import { etiquetaDeRuta } from '@/lib/rutas';
import { getExperiencias } from '@/server/queries/experience';
import { getSiteSettings } from '@/server/queries/site-settings';

/** Trayectoria completa: todas las experiencias con todos sus logros. */
export const revalidate = 3600;

const DESCRIPCION =
  'Roles donde el trabajo se midió en resultados: costos, tiempos y conversión.';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const titulo = etiquetaDeRuta(settings, '/experiencia', 'Experiencia');

  return {
    title: titulo,
    description: DESCRIPCION,
    alternates: { canonical: '/experiencia' },
    openGraph: { title: titulo, description: DESCRIPCION, url: '/experiencia' },
  };
}

export default async function ExperienciaPage() {
  const [experiencias, settings] = await Promise.all([
    getExperiencias(),
    getSiteSettings(),
  ]);

  const empresas = new Set(experiencias.map((experiencia) => experiencia.company)).size;

  return (
    <>
      <PageHeader
        eyebrow="Trayectoria"
        titulo={etiquetaDeRuta(settings, '/experiencia', 'Experiencia')}
        descripcion={DESCRIPCION}
      >
        {experiencias.length > 0 ? (
          <p className="mt-2 font-sans text-sm text-faint">
            {experiencias.length === 1
              ? '1 rol publicado'
              : `${experiencias.length} roles publicados`}
            {empresas > 1 ? ` en ${empresas} empresas` : null}.
          </p>
        ) : null}

        {settings?.cvAsset ? (
          <div className="mt-6">
            <EnlaceAccion href="/api/cv" variante="secundario" descarga>
              {settings.cvLabel}
            </EnlaceAccion>
          </div>
        ) : null}
      </PageHeader>

      <SeccionDeListado
        id="trayectoria"
        titulo="Listado de experiencias profesionales"
        className="container-page py-16 sm:py-20 lg:py-24"
      >
        {/*
          La lista completa NO recorta los logros: `/experiencia` es donde se
          leen enteros. El resumen de la home es el que aplica `limiteDeLogros`.
        */}
        <ListaDeExperiencias experiencias={experiencias} />
      </SeccionDeListado>
    </>
  );
}
