import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExperienceForm } from '@/components/admin/forms/experience-form';
import { getExperienciaPorId } from '@/server/queries/experience';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Editar experiencia',
  robots: { index: false, follow: false },
};

/** Fecha `@db.Date` -> `YYYY-MM-DD`, que es lo que espera un `<input type="date">`. */
function aValorDeInput(fecha: Date | null): string | null {
  if (!fecha) return null;
  return fecha.toISOString().slice(0, 10);
}

export default async function EditarExperienciaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const experiencia = await getExperienciaPorId(id);

  if (!experiencia) notFound();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Link href="/admin/experiencia" className="text-xs text-ice underline">
          ← Volver a experiencia
        </Link>
        <h1 className="text-2xl font-semibold">
          {experiencia.role} · {experiencia.company}
        </h1>
      </header>

      <ExperienceForm
        experiencia={{
          id: experiencia.id,
          company: experiencia.company,
          role: experiencia.role,
          employmentType: experiencia.employmentType,
          location: experiencia.location,
          startDate: aValorDeInput(experiencia.startDate) ?? '',
          endDate: aValorDeInput(experiencia.endDate),
          isCurrent: experiencia.isCurrent,
          periodLabel: experiencia.periodLabel,
          summary: experiencia.summary,
          companyUrl: experiencia.companyUrl,
          logoId: experiencia.logoId,
          isPublished: experiencia.isPublished,
          achievements: experiencia.achievements.map((logro) => ({
            id: logro.id,
            text: logro.text,
            isVisible: logro.isVisible,
          })),
          tags: experiencia.tags.map((relacion) => relacion.tag.name),
          logo: experiencia.logo
            ? {
                id: experiencia.logo.id,
                url: experiencia.logo.url,
                alt: experiencia.logo.alt,
                width: experiencia.logo.width,
                height: experiencia.logo.height,
              }
            : null,
        }}
      />
    </div>
  );
}
