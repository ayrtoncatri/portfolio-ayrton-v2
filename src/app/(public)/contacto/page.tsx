import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EnlaceAccion } from '@/components/public/enlace-accion';
import { ListaSocial, type EnlaceSocial } from '@/components/public/enlaces-sociales';
import { Pastilla } from '@/components/public/etiquetas';
import { FormularioDeContacto } from '@/components/public/formulario-de-contacto';
import { InlineMarkdown } from '@/components/public/markdown';
import { Reveal } from '@/components/public/reveal';
import { RuneWatermark } from '@/components/public/runas';
import { PageHeader } from '@/components/public/section';
import { getContacto } from '@/server/queries/contact';
import { getSiteSettings } from '@/server/queries/site-settings';

/**
 * Página de contacto.
 *
 * El teléfono NO aparece y no puede aparecer: `getContacto()` usa un `select`
 * explícito que ni siquiera lee la columna `phone` de la base
 * (`src/server/queries/contact.ts`). La decisión D14 de
 * `docs/decisiones-contenido.md` se cumple en la capa de datos, no confiando en
 * que la vista se acuerde de filtrarla.
 */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [contacto, settings] = await Promise.all([getContacto(), getSiteSettings()]);

  if (!contacto) return { title: 'Contacto', robots: { index: false, follow: false } };

  const descripcion =
    contacto.availabilityMessage ?? settings?.defaultDescription ?? undefined;

  return {
    title: 'Contacto',
    description: descripcion,
    alternates: { canonical: '/contacto' },
    openGraph: { title: 'Contacto', description: descripcion, url: '/contacto' },
  };
}

export default async function ContactoPage() {
  const contacto = await getContacto();

  if (!contacto) notFound();

  const sociales: EnlaceSocial[] = contacto.socialLinks.map((enlace) => ({
    id: enlace.id,
    platform: enlace.platform,
    label: enlace.label,
    url: enlace.url,
    handle: enlace.handle,
  }));

  return (
    <>
      <PageHeader eyebrow="Contacto" titulo={contacto.heading}>
        {contacto.intro ? (
          <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
            <InlineMarkdown contenido={contacto.intro} />
          </p>
        ) : null}

        {contacto.isAvailable ? (
          <Pastilla tono="disponible" className="mt-2 self-start">
            Disponible para nuevas oportunidades
          </Pastilla>
        ) : null}
      </PageHeader>

      <div className="relative isolate overflow-hidden">
        <RuneWatermark
          runa="thurisaz"
          className="top-10 right-[-3%] text-[26rem] sm:text-[34rem]"
        />

        <div className="container-page relative py-16 sm:py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
            <section aria-labelledby="formulario" className="min-w-0">
              <Reveal>
                <h2
                  id="formulario"
                  className="font-display text-h2 font-semibold text-parchment text-balance"
                >
                  {contacto.formEnabled ? 'Escríbeme' : 'Vías de contacto'}
                </h2>
              </Reveal>

              <div className="mt-8">
                {contacto.formEnabled ? (
                  <Reveal delay={0.05}>
                    <FormularioDeContacto correoDirecto={contacto.email} />
                  </Reveal>
                ) : (
                  /* Formulario desactivado desde el panel: se dice con claridad
                     y se ofrece la alternativa, en vez de mostrar campos que no
                     van a enviar nada. */
                  <Reveal
                    delay={0.05}
                    className="flex flex-col items-start gap-5 border border-dashed border-edge bg-surface/40 p-8"
                  >
                    <h3 className="font-display text-h3 font-semibold text-parchment">
                      El formulario está cerrado por ahora
                    </h3>
                    <p className="max-w-prose text-sm leading-relaxed text-muted text-pretty">
                      Sigue funcionando el correo directo, y también respondo por las
                      redes que aparecen aquí al lado.
                    </p>
                    <EnlaceAccion href={`mailto:${contacto.email}`} tamano="lg">
                      {contacto.email}
                    </EnlaceAccion>
                  </Reveal>
                )}
              </div>
            </section>

            <Reveal
              delay={0.1}
              className="flex flex-col gap-10 lg:sticky lg:top-28 lg:self-start"
            >
              <section aria-labelledby="datos-directos" className="flex flex-col gap-4">
                <h2
                  id="datos-directos"
                  className="font-sans text-eyebrow font-medium uppercase text-ice"
                >
                  Datos directos
                </h2>

                <dl className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1">
                    <dt className="font-sans text-xs tracking-wide text-faint">Correo</dt>
                    <dd>
                      <a
                        href={`mailto:${contacto.email}`}
                        className="font-mono text-sm break-all text-ice-bright underline decoration-ice/30 underline-offset-4 transition-colors hover:decoration-ice-bright"
                      >
                        {contacto.email}
                      </a>
                    </dd>
                  </div>

                  {contacto.location ? (
                    <div className="flex flex-col gap-1">
                      <dt className="font-sans text-xs tracking-wide text-faint">
                        Ubicación
                      </dt>
                      <dd className="font-sans text-sm text-parchment-dim">
                        {contacto.location}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </section>

              {contacto.availabilityMessage ? (
                <section
                  aria-labelledby="disponibilidad"
                  className="flex flex-col gap-3 border-l-2 border-ice/40 pl-5"
                >
                  <h2
                    id="disponibilidad"
                    className="font-sans text-eyebrow font-medium uppercase text-ice"
                  >
                    Disponibilidad
                  </h2>
                  <p className="text-sm leading-relaxed text-muted text-pretty">
                    {contacto.availabilityMessage}
                  </p>
                </section>
              ) : null}

              {sociales.length > 0 ? (
                <section aria-labelledby="redes" className="flex flex-col gap-2">
                  <h2
                    id="redes"
                    className="font-sans text-eyebrow font-medium uppercase text-ice"
                  >
                    Redes
                  </h2>
                  <ListaSocial enlaces={sociales} />
                </section>
              ) : null}
            </Reveal>
          </div>
        </div>
      </div>
    </>
  );
}
