import type { Metadata } from 'next';
import Link from 'next/link';
import { ExperienceList } from '@/components/admin/forms/experience-list';
import { getExperienciasParaPanel } from '@/server/queries/experience';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Experiencia',
  robots: { index: false, follow: false },
};

export default async function AdminExperienciaPage() {
  const experiencias = await getExperienciasParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Experiencia</h1>
          <p className="text-sm text-parchment/60">
            Lista ordenable. El orden de aqui es el del sitio publico.
          </p>
        </div>
        <Link
          href="/admin/experiencia/nueva"
          className="rounded-md bg-ice px-4 py-2 text-sm font-medium text-boreal hover:bg-ice/85"
        >
          Nueva experiencia
        </Link>
      </header>

      <ExperienceList
        experiencias={experiencias.map((experiencia) => ({
          id: experiencia.id,
          company: experiencia.company,
          role: experiencia.role,
          periodLabel: experiencia.periodLabel,
          isPublished: experiencia.isPublished,
        }))}
      />
    </div>
  );
}
