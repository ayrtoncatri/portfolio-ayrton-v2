import type { Metadata } from 'next';
import Link from 'next/link';
import { ExperienceForm } from '@/components/admin/forms/experience-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nueva experiencia',
  robots: { index: false, follow: false },
};

export default function NuevaExperienciaPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Link href="/admin/experiencia" className="text-xs text-ice underline">
          ← Volver a experiencia
        </Link>
        <h1 className="text-2xl font-semibold">Nueva experiencia</h1>
      </header>

      <ExperienceForm experiencia={null} />
    </div>
  );
}
