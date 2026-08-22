import type { Metadata } from 'next';
import { RejillaDeProyectos } from '@/components/public/bloques';
import { ListaDeEtiquetas } from '@/components/public/etiquetas';
import { PageHeader, SeccionDeListado } from '@/components/public/section';
import { etiquetaDeRuta } from '@/lib/rutas';
import { getProyectos } from '@/server/queries/projects';
import { getSiteSettings } from '@/server/queries/site-settings';

/** Todos los proyectos publicados, en el orden que fijó el dueño en el panel. */
export const revalidate = 3600;

const DESCRIPCION =
  'Plataformas y sistemas construidos de punta a punta, del modelo de datos a la interfaz.';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const titulo = etiquetaDeRuta(settings, '/proyectos', 'Proyectos');

  return {
    title: titulo,
    description: DESCRIPCION,
    alternates: { canonical: '/proyectos' },
    openGraph: { title: titulo, description: DESCRIPCION, url: '/proyectos' },
  };
}

export default async function ProyectosPage() {
  const [proyectos, settings] = await Promise.all([getProyectos(), getSiteSettings()]);

  // Se listan las categorías reales para dar contexto del alcance del trabajo.
  // Es un resumen, no un filtro: filtrar tres proyectos sería teatro de interfaz.
  const categorias = [...new Set(proyectos.map((proyecto) => proyecto.category))];

  return (
    <>
      <PageHeader
        eyebrow="Trabajo seleccionado"
        titulo={etiquetaDeRuta(settings, '/proyectos', 'Proyectos')}
        descripcion={DESCRIPCION}
      >
        {categorias.length > 0 ? (
          <ListaDeEtiquetas
            etiquetas={categorias}
            titulo="Áreas de trabajo de los proyectos"
            className="mt-4"
          />
        ) : null}
      </PageHeader>

      <SeccionDeListado
        id="listado"
        titulo="Listado de proyectos"
        className="container-page py-16 sm:py-20 lg:py-24"
      >
        <RejillaDeProyectos proyectos={proyectos} primeraEsPrioritaria />
      </SeccionDeListado>
    </>
  );
}
