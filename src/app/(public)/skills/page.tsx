import type { Metadata } from 'next';
import { RejillaDeSkills } from '@/components/public/bloques';
import { PageHeader, SeccionDeListado } from '@/components/public/section';
import { etiquetaDeRuta } from '@/lib/rutas';
import { getSiteSettings } from '@/server/queries/site-settings';
import { getSkills } from '@/server/queries/skills';

/** Stack completo, agrupado por categoría y en el orden fijado en el panel. */
export const revalidate = 3600;

const DESCRIPCION = 'Stack con el que trabajo a diario, agrupado por área.';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const titulo = etiquetaDeRuta(settings, '/skills', 'Skills');

  return {
    title: titulo,
    description: DESCRIPCION,
    alternates: { canonical: '/skills' },
    openGraph: { title: titulo, description: DESCRIPCION, url: '/skills' },
  };
}

export default async function SkillsPage() {
  const [categorias, settings] = await Promise.all([getSkills(), getSiteSettings()]);

  const total = categorias.reduce((suma, categoria) => suma + categoria.skills.length, 0);

  return (
    <>
      <PageHeader
        eyebrow="Herramientas"
        titulo={etiquetaDeRuta(settings, '/skills', 'Skills')}
        descripcion={DESCRIPCION}
      >
        {total > 0 ? (
          <p className="mt-2 font-sans text-sm text-faint">
            {total} habilidades en {categorias.length}{' '}
            {categorias.length === 1 ? 'categoría' : 'categorías'}. El nivel indica
            profundidad de uso real, no una autoevaluación.
          </p>
        ) : null}
      </PageHeader>

      <SeccionDeListado
        id="categorias"
        titulo="Categorías de habilidades técnicas"
        className="container-page py-16 sm:py-20 lg:py-24"
      >
        <RejillaDeSkills categorias={categorias} />
      </SeccionDeListado>
    </>
  );
}
