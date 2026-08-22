import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { ProjectList } from '@/components/admin/forms/project-list';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { getProyectosParaPanel } from '@/server/queries/projects';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Proyectos',
  robots: { index: false, follow: false },
};

/**
 * Colección de proyectos (brief §5).
 *
 * Igual que en Experiencia, la acción principal pasa por la primitiva `Button`:
 * el `text-boreal` inexistente de QA-016 vivía aquí y dejaba el botón en
 * 1,94:1. Ahora es `night` sobre `ice` = 7,44:1.
 */
export default async function AdminProyectosPage() {
  const proyectos = await getProyectosParaPanel();
  const publicadosSinPortada = proyectos.filter(
    (proyecto) => proyecto.isPublished && proyecto.coverImageId === null
  ).length;

  return (
    <ContenedorDePagina ancho="lista">
      <CabeceraDePagina
        titulo="Proyectos"
        descripcion="El orden de esta lista es el de /proyectos. Los destacados aparecen además en la portada del sitio."
        acciones={
          <Button asChild>
            <Link href="/admin/proyectos/nuevo">
              <Plus aria-hidden="true" />
              Nuevo proyecto
            </Link>
          </Button>
        }
      />

      {publicadosSinPortada > 0 ? (
        <Alert
          variant="warning"
          title={
            publicadosSinPortada === 1
              ? 'Hay 1 proyecto publicado sin portada'
              : `Hay ${publicadosSinPortada} proyectos publicados sin portada`
          }
        >
          El sitio los muestra con una placa tipográfica en lugar de una imagen. Al
          editarlos tendrás que subir una portada antes de volver a guardarlos como
          publicados.
        </Alert>
      ) : null}

      <ProjectList
        proyectos={proyectos.map((proyecto) => ({
          id: proyecto.id,
          title: proyecto.title,
          slug: proyecto.slug,
          year: proyecto.year,
          isPublished: proyecto.isPublished,
          isFeatured: proyecto.isFeatured,
          tienePortada: proyecto.coverImageId !== null,
        }))}
      />
    </ContenedorDePagina>
  );
}
