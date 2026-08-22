import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Botón-enlace del sitio público. Rectangular, sin sombras ni degradados:
 * la jerarquía la da el contraste, no el brillo.
 *
 * Los ratios están verificados sobre la paleta real:
 *   primario   texto `night` sobre `ice`        →  7,44:1  (AAA)
 *   secundario texto `parchment` sobre `night`  → 14,51:1  (AAA)
 *   fantasma   texto `ice` sobre `night`        →  7,44:1  (AAA)
 */
const estilos = cva(
  'inline-flex items-center justify-center gap-2.5 rounded-sm font-sans font-medium transition-colors duration-200 ease-[var(--ease-nordic)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ice-bright',
  {
    variants: {
      variante: {
        primario: 'bg-ice text-night hover:bg-ice-bright',
        secundario:
          'border border-edge-strong text-parchment hover:border-ice hover:text-ice-bright',
        fantasma: 'text-ice hover:text-ice-bright',
      },
      tamano: {
        sm: 'px-4 py-2 text-sm',
        md: 'px-6 py-3 text-sm',
        lg: 'px-7 py-3.5 text-base',
      },
    },
    defaultVariants: { variante: 'primario', tamano: 'md' },
  }
);

export type EnlaceAccionProps = {
  href: string;
  children: ReactNode;
  /** Fuerza `<a>` nativo y abre en pestaña nueva. */
  externo?: boolean;
  /** Atributo `download` para el CV. */
  descarga?: boolean;
  className?: string;
  /** Etiqueta accesible cuando el texto visible no basta por sí solo. */
  'aria-label'?: string;
} & VariantProps<typeof estilos>;

export function EnlaceAccion({
  href,
  children,
  variante,
  tamano,
  externo,
  descarga,
  className,
  ...resto
}: EnlaceAccionProps) {
  const clases = cn(estilos({ variante, tamano }), className);
  const esExterno = externo ?? /^https?:\/\//i.test(href);

  // `download` y los destinos externos necesitan `<a>` nativo: `next/link`
  // prefetch-earía una descarga o una URL de otro dominio sin sentido.
  if (esExterno || descarga) {
    return (
      <a
        href={href}
        className={clases}
        {...(descarga ? { download: '' } : {})}
        {...(esExterno ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
        {...resto}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={clases} {...resto}>
      {children}
    </Link>
  );
}

/**
 * Enlace de texto con flecha. Se usa para "Ver todos", "Volver", etc.
 * La flecha es decorativa y no se anuncia.
 */
export function EnlaceFlecha({
  href,
  children,
  direccion = 'adelante',
  externo,
  className,
}: {
  href: string;
  children: ReactNode;
  direccion?: 'adelante' | 'atras';
  externo?: boolean;
  className?: string;
}) {
  const contenido = (
    <>
      {direccion === 'atras' ? (
        <span
          aria-hidden="true"
          className="transition-transform group-hover:-translate-x-1"
        >
          &larr;
        </span>
      ) : null}
      <span className="underline decoration-ice/30 underline-offset-4 transition-colors group-hover:decoration-ice">
        {children}
      </span>
      {direccion === 'adelante' ? (
        <span
          aria-hidden="true"
          className="transition-transform group-hover:translate-x-1"
        >
          &rarr;
        </span>
      ) : null}
    </>
  );

  const clases = cn(
    'group inline-flex items-center gap-2 font-sans text-sm font-medium text-ice transition-colors hover:text-ice-bright',
    className
  );

  const esExterno = externo ?? /^https?:\/\//i.test(href);

  if (esExterno) {
    return (
      <a href={href} className={clases} target="_blank" rel="noreferrer noopener">
        {contenido}
      </a>
    );
  }

  return (
    <Link href={href} className={clases}>
      {contenido}
    </Link>
  );
}
