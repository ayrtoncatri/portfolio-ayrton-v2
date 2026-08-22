import type { Metadata } from 'next';
import { SettingsForm } from '@/components/admin/forms/settings-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getSiteSettingsParaPanel } from '@/server/queries/site-settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Configuración del sitio',
  robots: { index: false, follow: false },
};

export default async function AdminConfiguracionPage() {
  const settings = await getSiteSettingsParaPanel();

  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo="Configuración del sitio"
        descripcion="Metadatos SEO, imágenes sociales, tema, navegación y CV descargable."
      />
      <SettingsForm settings={settings} />
    </ContenedorDePagina>
  );
}
