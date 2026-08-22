import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { ExperienceList } from '@/components/admin/forms/experience-list';
import { Button } from '@/components/ui/button';
import { getExperienciasParaPanel } from '@/server/queries/experience';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Experiencia',
  robots: { index: false, follow: false },
};

/**
 * Colección de experiencias (brief §5).
 *
 * La acción principal pasa por la primitiva `Button`, no por un `<Link>` con
 * clases sueltas. Ese atajo fue exactamente el origen de QA-016: la clase
 * `text-boreal` no existía en `@theme`, Tailwind no generaba nada y el texto
 * heredaba `parchment` sobre `ice`, quedando en 1,94:1. Con `Button` el par es
 * `night` sobre `ice` = 7,44:1 (AAA), y el mismo error ya no es posible porque
 * el color no se escribe aquí.
 */
export default async function AdminExperienciaPage() {
  const experiencias = await getExperienciasParaPanel();

  return (
    <ContenedorDePagina ancho="lista">
      <CabeceraDePagina
        titulo="Experiencia"
        descripcion="Cada entrada de tu trayectoria profesional. El orden de esta lista es el que ve el visitante en /experiencia."
        acciones={
          <Button asChild>
            <Link href="/admin/experiencia/nueva">
              <Plus aria-hidden="true" />
              Nueva experiencia
            </Link>
          </Button>
        }
      />

      <ExperienceList
        experiencias={experiencias.map((experiencia) => ({
          id: experiencia.id,
          company: experiencia.company,
          role: experiencia.role,
          periodLabel: experiencia.periodLabel,
          isPublished: experiencia.isPublished,
          isCurrent: experiencia.isCurrent,
          logros: experiencia.achievements.length,
        }))}
      />
    </ContenedorDePagina>
  );
}
