import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectForm } from '@/components/admin/forms/project-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getMedios } from '@/server/queries/media';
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
  const [proyecto, medios] = await Promise.all([
    getProyectoPorId(id),
    getMedios({ kind: 'IMAGE', limite: 60 }),
  ]);

  if (!proyecto) notFound();

  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo={proyecto.title}
        descripcion={`${proyecto.year} · ${proyecto.category} · /proyectos/${proyecto.slug}`}
        volver={{ href: '/admin/proyectos', texto: 'Volver a Proyectos' }}
        acciones={
          <>
            {proyecto.isPublished ? (
              <Badge variant="success" conPunto>
                Publicado
              </Badge>
            ) : (
              <Badge variant="warning" conPunto>
                Borrador
              </Badge>
            )}

            {proyecto.isPublished ? (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/proyectos/${proyecto.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink aria-hidden="true" />
                  Ver en el sitio
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <ProjectForm
        biblioteca={medios.map((medio) => ({
          id: medio.id,
          url: medio.url,
          alt: medio.alt,
        }))}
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
          // `altOverride` viaja aparte del `alt` del archivo: si se fusionaran,
          // guardar volvería a escribir como texto propio del proyecto algo que
          // en realidad pertenece al `MediaAsset`.
          galeria: proyecto.images.map((imagen) => ({
            mediaId: imagen.mediaId,
            url: imagen.media.url,
            mediaAlt: imagen.media.alt,
            altOverride: imagen.altOverride ?? '',
            caption: imagen.caption ?? '',
            isVisible: imagen.isVisible,
          })),
        }}
      />
    </ContenedorDePagina>
  );
}
