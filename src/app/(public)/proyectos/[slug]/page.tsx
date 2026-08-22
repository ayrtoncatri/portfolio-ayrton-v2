import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EnlaceAccion, EnlaceFlecha } from '@/components/public/enlace-accion';
import { ListaDeEtiquetas } from '@/components/public/etiquetas';
import { FichaDeProyecto } from '@/components/public/ficha-de-proyecto';
import { GaleriaDeProyecto } from '@/components/public/galeria-de-proyecto';
import { Markdown } from '@/components/public/markdown';
import { PortadaDeProyecto } from '@/components/public/portada-de-proyecto';
import { Reveal } from '@/components/public/reveal';
import { Eyebrow } from '@/components/public/section';
import {
  getProyectoPorSlug,
  getProyectos,
  getSlugsDeProyectosPublicados,
} from '@/server/queries/projects';

/**
 * Detalle de un proyecto.
 *
 * Se prerrenderiza cada slug publicado (`generateStaticParams`) y se revalida
 * por su propio tag `project:<slug>`, así que editar un proyecto en el panel
 * refresca SOLO su página (ADR-001 §9.2).
 *
 * `dynamicParams` se deja activo: un slug nuevo creado desde el panel debe
 * responder sin esperar a un redeploy. Si no existe o está despublicado,
 * `getProyectoPorSlug` devuelve `null` y la ruta responde 404.
 */
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getSlugsDeProyectosPublicados();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = await getProyectoPorSlug(slug);

  if (!proyecto) {
    return { title: 'Proyecto no encontrado', robots: { index: false, follow: false } };
  }

  const titulo = proyecto.seoTitle ?? proyecto.title;
  const descripcion = proyecto.seoDescription ?? proyecto.summary;
  // og:image propio si existe; si no, la portada; si tampoco, hereda la del sitio.
  const social = proyecto.ogImage ?? proyecto.coverImage;

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/proyectos/${proyecto.slug}` },
    openGraph: {
      type: 'article',
      title: titulo,
      description: descripcion,
      url: `/proyectos/${proyecto.slug}`,
      ...(proyecto.publishedAt
        ? { publishedTime: proyecto.publishedAt.toISOString() }
        : {}),
      ...(social
        ? {
            images: [
              {
                url: social.url,
                width: social.width ?? undefined,
                height: social.height ?? undefined,
                alt: social.alt ?? proyecto.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: titulo,
      description: descripcion,
      ...(social ? { images: [social.url] } : {}),
    },
  };
}

export default async function ProyectoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [proyecto, todos] = await Promise.all([getProyectoPorSlug(slug), getProyectos()]);

  if (!proyecto) notFound();

  const etiquetas = proyecto.tags.map((relacion) => relacion.tag.name);

  // Navegación entre proyectos: se apoya en el MISMO orden de `/proyectos`, así
  // que "siguiente" significa lo mismo en las dos pantallas.
  const indice = todos.findIndex((otro) => otro.slug === proyecto.slug);
  const anterior = indice > 0 ? (todos[indice - 1] ?? null) : null;
  const siguiente =
    indice >= 0 && indice < todos.length - 1 ? (todos[indice + 1] ?? null) : null;

  return (
    <article>
      <header className="border-b border-hairline bg-carbon/40">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <Reveal className="flex flex-col gap-6">
            <EnlaceFlecha href="/proyectos" direccion="atras">
              Todos los proyectos
            </EnlaceFlecha>

            <div className="flex flex-col gap-4">
              <Eyebrow>{proyecto.category}</Eyebrow>
              <h1 className="max-w-4xl font-display text-h1 font-semibold text-parchment text-balance">
                {proyecto.title}
              </h1>
              <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
                {proyecto.description}
              </p>
            </div>

            {proyecto.demoUrl || proyecto.repoUrl ? (
              <div className="flex flex-wrap gap-3">
                {proyecto.demoUrl ? (
                  <EnlaceAccion href={proyecto.demoUrl} externo>
                    Ver el sitio en vivo
                  </EnlaceAccion>
                ) : null}
                {proyecto.repoUrl ? (
                  <EnlaceAccion href={proyecto.repoUrl} variante="secundario" externo>
                    Código en GitHub
                  </EnlaceAccion>
                ) : null}
              </div>
            ) : null}
          </Reveal>
        </div>
      </header>

      <div className="container-page py-14 sm:py-16 lg:py-20">
        <Reveal>
          <PortadaDeProyecto
            titulo={proyecto.title}
            categoria={proyecto.category}
            proporcion="ancha"
            prioridad
            sizes="(max-width: 1280px) 100vw, 1216px"
            className="border border-edge"
            imagen={
              proyecto.coverImage
                ? {
                    url: proyecto.coverImage.url,
                    alt: proyecto.coverImage.alt,
                    blurDataUrl: proyecto.coverImage.blurDataUrl,
                  }
                : null
            }
          />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <div className="min-w-0">
            <Reveal>
              {proyecto.contentMarkdown ? (
                <Markdown contenido={proyecto.contentMarkdown} nivelBase={2} />
              ) : (
                /* Sin contenido extenso todavía: se muestra el resumen en vez
                   de dejar la columna principal en blanco. */
                <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
                  {proyecto.summary}
                </p>
              )}
            </Reveal>
          </div>

          <Reveal
            delay={0.08}
            className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start"
          >
            <FichaDeProyecto
              datos={[
                { termino: 'Rol', valor: proyecto.role },
                { termino: 'Cliente', valor: proyecto.client },
                { termino: 'Año', valor: String(proyecto.year) },
                { termino: 'Categoría', valor: proyecto.category },
              ]}
            />

            {etiquetas.length > 0 ? (
              <div className="flex flex-col gap-3">
                <h2 className="font-sans text-eyebrow font-medium uppercase text-faint">
                  Tecnologías
                </h2>
                <ListaDeEtiquetas
                  etiquetas={etiquetas}
                  titulo={`Tecnologías de ${proyecto.title}`}
                />
              </div>
            ) : null}
          </Reveal>
        </div>
      </div>

      {proyecto.images.length > 0 ? (
        <section
          aria-labelledby="galeria"
          className="border-t border-hairline bg-carbon/30"
        >
          <div className="container-page py-16 sm:py-20">
            <Reveal>
              <h2
                id="galeria"
                className="font-display text-h2 font-semibold text-parchment"
              >
                Galería
              </h2>
            </Reveal>
            <div className="mt-10">
              <GaleriaDeProyecto
                imagenes={proyecto.images}
                tituloDelProyecto={proyecto.title}
              />
            </div>
          </div>
        </section>
      ) : null}

      {anterior || siguiente ? (
        <nav
          aria-label="Otros proyectos"
          className="border-t border-hairline bg-carbon/40"
        >
          <div className="container-page grid grid-cols-1 gap-6 py-10 sm:grid-cols-2 sm:py-12">
            {anterior ? (
              <Link
                href={`/proyectos/${anterior.slug}`}
                className="group flex flex-col gap-2 py-4"
              >
                <span className="font-sans text-eyebrow font-medium uppercase text-faint">
                  Proyecto anterior
                </span>
                <span className="font-display text-h3 font-semibold text-parchment transition-colors group-hover:text-ice-bright">
                  <span aria-hidden="true" className="mr-2">
                    &larr;
                  </span>
                  {anterior.title}
                </span>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}

            {siguiente ? (
              <Link
                href={`/proyectos/${siguiente.slug}`}
                className="group flex flex-col gap-2 py-4 sm:items-end sm:border-l sm:border-hairline sm:pl-8 sm:text-right"
              >
                <span className="font-sans text-eyebrow font-medium uppercase text-faint">
                  Proyecto siguiente
                </span>
                <span className="font-display text-h3 font-semibold text-parchment transition-colors group-hover:text-ice-bright">
                  {siguiente.title}
                  <span aria-hidden="true" className="ml-2">
                    &rarr;
                  </span>
                </span>
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </article>
  );
}
