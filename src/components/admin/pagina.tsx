import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Cabecera y contenedor estándar de una página del panel.
 *
 * Existe para que las quince rutas de `/admin` compartan el mismo ritmo: dónde
 * está el `h1`, dónde el enlace de volver, dónde la acción principal y cuánto
 * mide la columna de contenido. Sin esto, cada página inventa su propio margen
 * y el panel se siente como cinco productos distintos.
 */

export function CabeceraDePagina({
  titulo,
  descripcion,
  volver,
  acciones,
}: {
  titulo: string;
  descripcion?: string;
  /** Enlace de retorno, para las páginas de detalle. */
  volver?: { href: string; texto: string };
  /** Acción principal, alineada a la derecha en pantallas anchas. */
  acciones?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4">
      {volver ? (
        <Link
          href={volver.href}
          className="inline-flex w-fit items-center gap-1.5 rounded-sm font-sans text-xs text-ice-bright transition-colors hover:text-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          {volver.texto}
        </Link>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="font-display text-xl font-semibold text-parchment sm:text-2xl">
            {titulo}
          </h1>
          {descripcion ? (
            <p className="max-w-2xl text-sm leading-relaxed text-muted text-pretty">
              {descripcion}
            </p>
          ) : null}
        </div>

        {acciones ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{acciones}</div>
        ) : null}
      </div>
    </header>
  );
}

/**
 * Columna de contenido de una página del panel.
 * `ancho` acota la medida: los formularios se leen mal a 1.400 px de ancho,
 * pero una tabla o una cuadrícula de archivos agradece todo el espacio.
 */
export function ContenedorDePagina({
  children,
  ancho = 'formulario',
  className,
}: {
  children: ReactNode;
  ancho?: 'formulario' | 'lista' | 'completo';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6',
        ancho === 'formulario' && 'max-w-3xl',
        ancho === 'lista' && 'max-w-5xl',
        className
      )}
    >
      {children}
    </div>
  );
}
