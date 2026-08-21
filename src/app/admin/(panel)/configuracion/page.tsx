import type { Metadata } from 'next';
import { SettingsForm } from '@/components/admin/forms/settings-form';
import { getSiteSettingsParaPanel } from '@/server/queries/site-settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Configuración del sitio',
  robots: { index: false, follow: false },
};

export default async function AdminConfiguracionPage() {
  const settings = await getSiteSettingsParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Configuración del sitio</h1>
        <p className="text-sm text-parchment/60">
          Metadatos SEO, imagenes sociales, tema, navegacion y CV descargable.
        </p>
      </header>

      <SettingsForm settings={settings} />
    </div>
  );
}
