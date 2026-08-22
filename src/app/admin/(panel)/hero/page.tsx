import type { Metadata } from 'next';
import { HeroForm } from '@/components/admin/forms/hero-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getHeroParaPanel } from '@/server/queries/hero';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Hero',
  robots: { index: false, follow: false },
};

export default async function AdminHeroPage() {
  const hero = await getHeroParaPanel();

  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo="Hero"
        descripcion="Lo primero que ve quien entra al sitio: título, subtítulo, ubicación, imagen de fondo y botones."
      />
      <HeroForm hero={hero} />
    </ContenedorDePagina>
  );
}
