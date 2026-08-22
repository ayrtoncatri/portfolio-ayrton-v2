import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectForm } from '@/components/admin/forms/project-form';
import { getProyectoPorId } from '@/server/queries/projects';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Editar proyecto',
  robots: { index: false, follow: false },
};

export default async function EditarProyectoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proyecto = await getProyectoPorId(id);

  if (!proyecto) notFound();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Link href="/admin/proyectos" className="text-xs text-ice underline">
          ← Volver a proyectos
        </Link>
        <h1 className="text-2xl font-semibold">{proyecto.title}</h1>
      </header>

      <ProjectForm
        proyecto={{
          id: proyecto.id,
          title: proyecto.title,
          slug: proyecto.slug,
          category: proyecto.category,
          role: proyecto.role,
          client: proyecto.client,
          year: proyecto.year,
          summary: proyecto.summary,
          description: proyecto.description,
          contentMarkdown: proyecto.contentMarkdown,
          demoUrl: proyecto.demoUrl,
          repoUrl: proyecto.repoUrl,
          coverImageId: proyecto.coverImageId,
          ogImageId: proyecto.ogImageId,
          seoTitle: proyecto.seoTitle,
          seoDescription: proyecto.seoDescription,
          isFeatured: proyecto.isFeatured,
          isPublished: proyecto.isPublished,
          tags: proyecto.tags.map((relacion) => relacion.tag.name),
          cover: proyecto.coverImage
            ? {
                id: proyecto.coverImage.id,
                url: proyecto.coverImage.url,
                alt: proyecto.coverImage.alt,
                width: proyecto.coverImage.width,
                height: proyecto.coverImage.height,
              }
            : null,
          og: proyecto.ogImage
            ? {
                id: proyecto.ogImage.id,
                url: proyecto.ogImage.url,
                alt: proyecto.ogImage.alt,
                width: proyecto.ogImage.width,
                height: proyecto.ogImage.height,
              }
            : null,
          galeria: proyecto.images.map((imagen) => ({
            mediaId: imagen.mediaId,
            url: imagen.media.url,
            alt: imagen.altOverride ?? imagen.media.alt,
            caption: imagen.caption,
          })),
        }}
      />
    </div>
  );
}
