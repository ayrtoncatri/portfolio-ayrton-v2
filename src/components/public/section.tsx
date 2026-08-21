import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from './reveal';

/**
 * Estructura editorial compartida por todas las secciones del sitio público.
 *
 * Un solo componente fija el ritmo vertical, el ancho de la columna y la
 * jerarquía de encabezados. Que el título sea `h2` no es negociable desde
 * fuera: la página aporta su `h1` y las secciones cuelgan de él.
 */

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('font-sans text-eyebrow font-medium uppercase text-ice', className)}>
      {children}
    </p>
  );
}

export type SectionProps = {
  /** Ancla para la navegación. Opcional. */
  id?: string;
  /** Texto pequeño sobre el título. */
  eyebrow?: string;
  /** Título de la sección. Se renderiza como `h2`. */
  titulo: string;
  /** Bajada opcional bajo el título. */
  descripcion?: string;
  /** Acción a la derecha del encabezado (por ejemplo, "Ver todos"). */
  accion?: ReactNode;
  children: ReactNode;
  className?: string;
  /** `true` para quitar el padding vertical estándar. */
  sinEspaciado?: boolean;
};

export function Section({
  id,
  eyebrow,
  titulo,
  descripcion,
  accion,
  children,
  className,
  sinEspaciado = false,
}: SectionProps) {
  const idTitulo = id ? `${id}-titulo` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={idTitulo}
      className={cn(!sinEspaciado && 'py-20 sm:py-24 lg:py-32', className)}
    >
      <div className="container-page">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <h2
              id={idTitulo}
              className="font-display text-h2 font-semibold text-parchment text-balance"
            >
              {titulo}
            </h2>
            {descripcion ? (
              <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
                {descripcion}
              </p>
            ) : null}
          </div>
          {accion ? <div className="shrink-0">{accion}</div> : null}
        </Reveal>

        <div className="mt-10 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}

/**
 * Cabecera de página interior. Aporta el `h1` de la ruta.
 * Existe para que Hero y páginas internas no dupliquen maquetado.
 */
export function PageHeader({
  eyebrow,
  titulo,
  descripcion,
  children,
}: {
  eyebrow?: string;
  titulo: string;
  descripcion?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-hairline bg-carbon/40">
      <div className="container-page py-16 sm:py-20 lg:py-24">
        <Reveal className="flex max-w-3xl flex-col gap-4">
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <h1 className="font-display text-h1 font-semibold text-parchment text-balance">
            {titulo}
          </h1>
          {descripcion ? (
            <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
              {descripcion}
            </p>
          ) : null}
          {children}
        </Reveal>
      </div>
    </header>
  );
}
