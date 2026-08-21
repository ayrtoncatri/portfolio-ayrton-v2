import type { Metadata } from 'next';
import { AboutForm } from '@/components/admin/forms/about-form';
import { getAboutParaPanel } from '@/server/queries/about';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sobre Mí',
  robots: { index: false, follow: false },
};

export default async function AdminAboutPage() {
  const about = await getAboutParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Sobre Mí</h1>
        <p className="text-sm text-parchment/60">
          Texto largo en Markdown, foto de perfil, soft skills y formacion.
        </p>
      </header>

      <AboutForm about={about} />
    </div>
  );
}
