import type { Metadata } from 'next';
import { HeroForm } from '@/components/admin/forms/hero-form';
import { getHeroParaPanel } from '@/server/queries/hero';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Hero',
  robots: { index: false, follow: false },
};

export default async function AdminHeroPage() {
  const hero = await getHeroParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Hero</h1>
        <p className="text-sm text-parchment/60">
          Lo primero que ve quien entra al sitio: titulo, subtitulo, ubicacion, fondo y
          botones.
        </p>
      </header>

      <HeroForm hero={hero} />
    </div>
  );
}
