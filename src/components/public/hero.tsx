import Image from 'next/image';
import type { HeroPublico } from '@/server/queries/hero';
import { urlDeMedioOptimizada } from '@/lib/media-url';
import { cn } from '@/lib/utils';
import { EnlaceAccion } from './enlace-accion';
import { Reveal } from './reveal';
import { RuneWatermark } from './runas';

/**
 * Hero editorial: la tipografía es el protagonista, no la imagen.
 *
 * Diseño deliberadamente "estudio escandinavo": nombre en serif a tamaño
 * display, una regla fina, el rol en versalitas y una columna de texto estrecha.
 * Funciona **igual de bien sin imagen de fondo**, que es el estado por defecto
 * al que se aspira: el fondo es un realce opcional, no el andamio del diseño.
 *
 * Sobre la imagen, cuando existe:
 *  - va por `next/image` (AVIF/WebP, `sizes` explícito) para que el navegador
 *    nunca descargue el original pesado;
 *  - lleva `priority` porque es el LCP cuando está presente;
 *  - `overlayOpacity` del modelo controla la intensidad del velo, así que el
 *    dueño puede oscurecerla desde el panel si un fondo claro compromete el
 *    contraste del texto.
 */

const VARIANTE_CTA = {
  PRIMARY: 'primario',
  SECONDARY: 'secundario',
  GHOST: 'fantasma',
} as const;

export function Hero({ hero }: { hero: NonNullable<HeroPublico> }) {
  const fondo = hero.backgroundImage;
  const velo = Math.min(100, Math.max(0, hero.overlayOpacity)) / 100;

  return (
    <section
      aria-labelledby="hero-titulo"
      className="relative isolate overflow-hidden border-b border-hairline"
    >
      {fondo ? (
        <div className="absolute inset-0 -z-10">
          {/* El original en Cloudinary es un PNG de 2,2 MB. Pedirlo ya
              convertido y acotado evita que el optimizador de Next cargue ese
              peso antes de poder servir nada (QA-006: LCP de 4,3 s). */}
          <Image
            src={urlDeMedioOptimizada(fondo.url)}
            alt=""
            aria-hidden="true"
            fill
            priority
            quality={60}
            sizes="100vw"
            className="object-cover object-center"
            {...(fondo.blurDataUrl
              ? { placeholder: 'blur' as const, blurDataURL: fondo.blurDataUrl }
              : {})}
          />
          {/* Velo controlado desde el panel + degradado fijo hacia el pie, para
              que el borde inferior funda con el resto de la página. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-night"
            style={{ opacity: velo }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/40 to-night"
          />
        </div>
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {/* Sin imagen: una aurora tenue construida solo con degradados CSS.
              Cero bytes de red, cero riesgo para el LCP. */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_15%_0%,var(--color-carbon)_0%,var(--color-night)_60%)]" />
          <div className="absolute -top-1/3 right-0 h-[70vh] w-[70vw] rounded-full bg-ice/[0.06] blur-[120px]" />
        </div>
      )}

      <RuneWatermark
        runa="othala"
        className="-top-16 right-[-4%] text-[36rem] opacity-70 sm:text-[46rem]"
      />

      <div className="container-page relative py-24 sm:py-32 lg:py-40">
        <div className="max-w-4xl">
          {hero.eyebrow ? (
            <Reveal>
              {/*
                El eyebrow es un ornamento rúnico ("ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ" es el nombre
                transliterado). Se oculta al lector de pantalla porque el mismo
                nombre está justo debajo, en el `h1`, en alfabeto latino:
                anunciarlo dos veces —una de ellas como glifos sueltos— es ruido.
              */}
              <p
                aria-hidden="true"
                className="mb-6 font-sans text-eyebrow font-medium uppercase text-ice/80 select-none"
              >
                {hero.eyebrow}
              </p>
            </Reveal>
          ) : null}

          <Reveal delay={0.05}>
            <h1
              id="hero-titulo"
              className="font-display text-display font-semibold text-parchment text-balance"
            >
              {hero.title}
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-8 flex flex-col gap-5 sm:mt-10">
              <div
                aria-hidden="true"
                className="h-px w-24 bg-gradient-to-r from-ice to-transparent"
              />
              <p className="max-w-2xl font-sans text-sm font-medium tracking-[0.14em] uppercase text-ice-soft sm:text-base">
                {hero.subtitle}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-7 max-w-[var(--measure)] text-lead text-muted text-pretty">
              {hero.shortDescription}
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              {hero.ctas.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {hero.ctas.map((cta) => (
                    <EnlaceAccion
                      key={cta.id}
                      href={cta.href}
                      variante={VARIANTE_CTA[cta.variant]}
                      tamano="lg"
                      descarga={cta.isDownload}
                      externo={cta.opensInNewTab}
                    >
                      {cta.label}
                    </EnlaceAccion>
                  ))}
                </div>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <p
              className={cn(
                'mt-10 inline-flex items-center gap-2.5 font-sans text-xs tracking-[0.18em] uppercase text-faint'
              )}
            >
              <span aria-hidden="true" className="text-ice/70">
                ᛟ
              </span>
              {hero.location}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
