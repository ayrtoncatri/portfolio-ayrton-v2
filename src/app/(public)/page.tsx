import type { Metadata } from 'next';
import {
  DestacadosSobreMi,
  IntroSobreMi,
  ListaDeExperiencias,
  RejillaDeProyectos,
  RejillaDeSkills,
  RetratoSobreMi,
} from '@/components/public/bloques';
import { EnlaceAccion, EnlaceFlecha } from '@/components/public/enlace-accion';
import { Pastilla } from '@/components/public/etiquetas';
import { Hero } from '@/components/public/hero';
import { InlineMarkdown } from '@/components/public/markdown';
import { Reveal } from '@/components/public/reveal';
import { RuneDivider, RuneWatermark } from '@/components/public/runas';
import { Eyebrow, PageHeader, Section } from '@/components/public/section';
import { getAbout } from '@/server/queries/about';
import { getContacto } from '@/server/queries/contact';
import { getExperiencias } from '@/server/queries/experience';
import { getHero } from '@/server/queries/hero';
import { getProyectos } from '@/server/queries/projects';
import { getSiteSettings } from '@/server/queries/site-settings';
import { getSkills } from '@/server/queries/skills';

/**
 * Home. Es un recorrido corto por las seis secciones, con enlace a la página
 * completa de cada una. Cada bloque se alimenta de su consulta cacheada por
 * tags: ninguna cadena de esta página está escrita a mano.
 *
 * Red de seguridad de 1 hora (ADR-001 §9.2); la invalidación real la dispara el
 * panel. Debe ser un literal analizable estáticamente por Next.
 */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  return {
    // `default` del template ya cubre el título; aquí solo se fija el canonical.
    alternates: { canonical: '/' },
    description: settings?.defaultDescription,
  };
}

/** Cuántos logros por experiencia se muestran en el resumen de la home. */
const LOGROS_EN_LA_HOME = 3;

/** Cuántos proyectos entran en la cuadrícula de la home. */
const PROYECTOS_EN_LA_HOME = 3;

export default async function HomePage() {
  const [hero, about, experiencias, proyectos, categorias, contacto, settings] =
    await Promise.all([
      getHero(),
      getAbout(),
      getExperiencias(),
      getProyectos(),
      getSkills(),
      getContacto(),
      getSiteSettings(),
    ]);

  if (!hero) {
    console.warn(
      '[público] no hay HeroContent publicado: la home usa la cabecera de respaldo.'
    );
  }

  // Se priorizan los destacados; si no hay ninguno marcado, se toman los
  // primeros según el orden que fijó el dueño en el panel.
  const destacados = proyectos.filter((proyecto) => proyecto.isFeatured);
  const proyectosVisibles = (destacados.length > 0 ? destacados : proyectos).slice(
    0,
    PROYECTOS_EN_LA_HOME
  );

  return (
    <>
      {hero ? (
        <Hero hero={hero} />
      ) : (
        /*
         * Sin hero publicado la página seguiría necesitando su `h1`: una página
         * sin encabezado de primer nivel rompe la jerarquía y deja a quien
         * navega por encabezados sin punto de entrada. Se compone uno con la
         * configuración del sitio y se registra el hueco en el log del servidor.
         */
        <PageHeader
          eyebrow="Portfolio"
          titulo={settings?.defaultTitle ?? 'Ayrton Catri'}
          descripcion={settings?.defaultDescription ?? undefined}
        />
      )}

      {about ? (
        <Section
          id="sobre-mi"
          eyebrow="Sobre mí"
          titulo={about.heading}
          accion={<EnlaceFlecha href="/sobre-mi">Leer el perfil completo</EnlaceFlecha>}
        >
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
            <div className="flex flex-col gap-10">
              <IntroSobreMi about={about} />
              <DestacadosSobreMi destacados={about.highlights} />
            </div>

            {about.photo ? (
              <Reveal delay={0.1} className="lg:pt-2">
                <RetratoSobreMi foto={about.photo} />
              </Reveal>
            ) : null}
          </div>
        </Section>
      ) : null}

      <RuneDivider className="container-page" runa="ingwaz" />

      <Section
        id="experiencia"
        eyebrow="Trayectoria"
        titulo="Experiencia profesional"
        descripcion="Roles donde el trabajo se midió en resultados: costos, tiempos y conversión."
        accion={
          <EnlaceFlecha href="/experiencia">Ver la trayectoria completa</EnlaceFlecha>
        }
      >
        <ListaDeExperiencias
          experiencias={experiencias}
          limiteDeLogros={LOGROS_EN_LA_HOME}
        />
      </Section>

      <Section
        id="proyectos"
        eyebrow="Trabajo seleccionado"
        titulo="Proyectos"
        descripcion="Plataformas y sistemas construidos de punta a punta, del modelo de datos a la interfaz."
        accion={<EnlaceFlecha href="/proyectos">Ver todos los proyectos</EnlaceFlecha>}
        className="border-y border-hairline bg-carbon/30"
      >
        <RejillaDeProyectos proyectos={proyectosVisibles} />
      </Section>

      <Section
        id="skills"
        eyebrow="Herramientas"
        titulo="Habilidades técnicas"
        descripcion="Stack con el que trabajo a diario, agrupado por área."
        accion={<EnlaceFlecha href="/skills">Ver el detalle</EnlaceFlecha>}
      >
        <RejillaDeSkills categorias={categorias.slice(0, 4)} />
      </Section>

      {contacto ? (
        <section
          aria-labelledby="contacto-home"
          className="relative isolate overflow-hidden border-t border-hairline bg-carbon/40"
        >
          <RuneWatermark
            runa="thurisaz"
            className="-bottom-24 left-[-2%] text-[24rem] sm:text-[30rem]"
          />

          <div className="container-page relative py-20 sm:py-24 lg:py-28">
            <Reveal className="flex max-w-3xl flex-col gap-6">
              <Eyebrow>Contacto</Eyebrow>
              <h2
                id="contacto-home"
                className="font-display text-h2 font-semibold text-parchment text-balance"
              >
                {contacto.heading}
              </h2>

              {contacto.intro ? (
                <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
                  <InlineMarkdown contenido={contacto.intro} />
                </p>
              ) : null}

              {contacto.isAvailable ? (
                <Pastilla tono="disponible" className="self-start">
                  Disponible para nuevas oportunidades
                </Pastilla>
              ) : null}

              <div className="mt-2 flex flex-wrap gap-3">
                <EnlaceAccion href="/contacto" tamano="lg">
                  Enviar un mensaje
                </EnlaceAccion>
                <EnlaceAccion
                  href={`mailto:${contacto.email}`}
                  variante="secundario"
                  tamano="lg"
                >
                  {contacto.email}
                </EnlaceAccion>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}
    </>
  );
}
