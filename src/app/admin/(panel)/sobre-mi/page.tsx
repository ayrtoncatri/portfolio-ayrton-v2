import type { Metadata } from 'next';
import { AboutForm } from '@/components/admin/forms/about-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getAboutParaPanel } from '@/server/queries/about';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sobre Mí',
  robots: { index: false, follow: false },
};

export default async function AdminAboutPage() {
  const about = await getAboutParaPanel();

  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo="Sobre Mí"
        descripcion="Texto largo en Markdown, foto de perfil, fortalezas y formación."
      />
      <AboutForm about={about} />
    </ContenedorDePagina>
  );
}
