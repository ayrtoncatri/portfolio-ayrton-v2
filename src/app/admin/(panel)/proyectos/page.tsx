import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectList } from '@/components/admin/forms/project-list';
import { getProyectosParaPanel } from '@/server/queries/projects';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Proyectos',
  robots: { index: false, follow: false },
};

export default async function AdminProyectosPage() {
  const proyectos = await getProyectosParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Proyectos</h1>
          <p className="text-sm text-parchment/60">
            Lista ordenable. Los destacados aparecen ademas en la portada.
          </p>
        </div>
        <Link
          href="/admin/proyectos/nuevo"
          className="rounded-md bg-ice px-4 py-2 text-sm font-medium text-boreal hover:bg-ice/85"
        >
          Nuevo proyecto
        </Link>
      </header>

      <ProjectList
        proyectos={proyectos.map((proyecto) => ({
          id: proyecto.id,
          title: proyecto.title,
          slug: proyecto.slug,
          year: proyecto.year,
          isPublished: proyecto.isPublished,
          tienePortada: proyecto.coverImageId !== null,
        }))}
      />
    </div>
  );
}
