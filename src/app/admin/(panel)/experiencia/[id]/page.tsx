import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExperienceForm } from '@/components/admin/forms/experience-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { Badge } from '@/components/ui/badge';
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
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo={`${experiencia.role} · ${experiencia.company}`}
        descripcion={experiencia.periodLabel}
        volver={{ href: '/admin/experiencia', texto: 'Volver a Experiencia' }}
        acciones={
          experiencia.isPublished ? (
            <Badge variant="success" conPunto>
              Publicada
            </Badge>
          ) : (
            <Badge variant="warning" conPunto>
              Sin publicar
            </Badge>
          )
        }
      />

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
    </ContenedorDePagina>
  );
}
