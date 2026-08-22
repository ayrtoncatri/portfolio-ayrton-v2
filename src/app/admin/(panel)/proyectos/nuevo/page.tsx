import type { Metadata } from 'next';
import { ProjectForm } from '@/components/admin/forms/project-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getMedios } from '@/server/queries/media';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nuevo proyecto',
  robots: { index: false, follow: false },
};

export default async function NuevoProyectoPage() {
  // La biblioteca alimenta el selector "Elegir de la biblioteca" de la galería:
  // reutilizar una imagen ya subida no debería obligar a volver a cargarla.
  const medios = await getMedios({ kind: 'IMAGE', limite: 60 });

  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo="Nuevo proyecto"
        descripcion="Se agrega al final de la lista. Para publicarlo hace falta una imagen de portada."
        volver={{ href: '/admin/proyectos', texto: 'Volver a Proyectos' }}
      />

      <ProjectForm
        proyecto={null}
        biblioteca={medios.map((medio) => ({
          id: medio.id,
          url: medio.url,
          alt: medio.alt,
        }))}
      />
    </ContenedorDePagina>
  );
}
