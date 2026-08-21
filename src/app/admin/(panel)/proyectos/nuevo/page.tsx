import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectForm } from '@/components/admin/forms/project-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nuevo proyecto',
  robots: { index: false, follow: false },
};

export default function NuevoProyectoPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Link href="/admin/proyectos" className="text-xs text-ice underline">
          ← Volver a proyectos
        </Link>
        <h1 className="text-2xl font-semibold">Nuevo proyecto</h1>
      </header>

      <ProjectForm proyecto={null} />
    </div>
  );
}
