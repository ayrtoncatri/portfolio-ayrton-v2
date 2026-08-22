import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  DestacadosSobreMi,
  FormacionSobreMi,
  RetratoSobreMi,
} from '@/components/public/bloques';
import { EnlaceAccion } from '@/components/public/enlace-accion';
import { Markdown } from '@/components/public/markdown';
import { Reveal } from '@/components/public/reveal';
import { RuneDivider } from '@/components/public/runas';
import { PageHeader, Section } from '@/components/public/section';
import { etiquetaDeRuta } from '@/lib/rutas';
import { getAbout } from '@/server/queries/about';
import { getSiteSettings } from '@/server/queries/site-settings';

/**
 * Perfil completo. Es la página más editorial del sitio: una sola columna de
 * texto a medida legible, el retrato en una columna lateral que se queda fija
 * en pantallas grandes, y el resto del contenido colgando en secciones claras.
 *
 * Red de seguridad de 1 hora (ADR-001 §9.2). Debe ser un literal.
 */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()]);

  if (!about) return { title: 'Sobre Mí', robots: { index: false, follow: false } };

  const titulo = etiquetaDeRuta(settings, '/sobre-mi', 'Sobre Mí');
  const descripcion = about.subheading ?? settings?.defaultDescription ?? undefined;

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: '/sobre-mi' },
    openGraph: {
      type: 'profile',
      title: titulo,
      description: descripcion,
      url: '/sobre-mi',
      ...(about.photo
        ? {
            images: [
              {
                url: about.photo.url,
                width: about.photo.width ?? undefined,
                height: about.photo.height ?? undefined,
                alt: about.photo.alt ?? titulo,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function SobreMiPage() {
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()]);

  // La sección existe o no existe. Si el dueño la despublicó desde el panel,
  // la respuesta honesta es 404, no una página vacía que finge tener contenido.
  if (!about) notFound();

  const tieneCta = Boolean(about.ctaLabel && about.ctaHref);

  return (
    <>
      <PageHeader
        eyebrow={etiquetaDeRuta(settings, '/sobre-mi', 'Sobre Mí')}
        titulo={about.heading}
        descripcion={about.subheading ?? undefined}
      />

      <div className="container-page py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <Reveal className="min-w-0">
            <Markdown contenido={about.introMarkdown} nivelBase={2} />
          </Reveal>

          {about.photo ? (
            <Reveal delay={0.1} className="lg:sticky lg:top-28 lg:self-start">
              <RetratoSobreMi foto={about.photo} prioridad />
            </Reveal>
          ) : null}
        </div>
      </div>

      {about.valuePropMarkdown ? (
        <>
          <RuneDivider className="container-page" runa="algiz" />

          <Section
            id="propuesta-de-valor"
            eyebrow="Enfoque"
            titulo={about.valuePropTitle ?? 'Propuesta de valor'}
          >
            <div className="max-w-[var(--measure)] border-l-2 border-ice/40 pl-6 sm:pl-8">
              <Markdown contenido={about.valuePropMarkdown} nivelBase={3} />
            </div>
          </Section>
        </>
      ) : null}

      {about.highlights.length > 0 ? (
        <Section
          id="fortalezas"
          eyebrow="Cómo trabajo"
          titulo="Fortalezas"
          descripcion="Las capacidades que sostienen el trabajo técnico del día a día."
          className="border-y border-hairline bg-carbon/30"
        >
          <DestacadosSobreMi destacados={about.highlights} />
        </Section>
      ) : null}

      {about.education.length > 0 ? (
        <Section
          id="formacion"
          eyebrow="Base"
          titulo="Formación y certificaciones"
          descripcion="Estudios formales y certificaciones que respaldan el perfil."
        >
          <FormacionSobreMi formacion={about.education} />
        </Section>
      ) : null}

      {tieneCta ? (
        <div className="container-page pb-24 sm:pb-28">
          <Reveal>
            <EnlaceAccion href={about.ctaHref ?? '/'} tamano="lg">
              {about.ctaLabel}
            </EnlaceAccion>
          </Reveal>
        </div>
      ) : null}
    </>
  );
}
