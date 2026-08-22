import type { Metadata } from 'next';
import { ExperienceForm } from '@/components/admin/forms/experience-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nueva experiencia',
  robots: { index: false, follow: false },
};

export default function NuevaExperienciaPage() {
  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo="Nueva experiencia"
        descripcion="Se agrega al final de la lista. Puedes moverla de sitio después, desde el listado."
        volver={{ href: '/admin/experiencia', texto: 'Volver a Experiencia' }}
      />

      <ExperienceForm experiencia={null} />
    </ContenedorDePagina>
  );
}
