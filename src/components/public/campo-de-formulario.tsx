'use client';

import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Campos del formulario público.
 *
 * Son deliberadamente distintos a los del panel: aquí el control tiene que
 * verse dentro de un fondo oscuro y editorial, no dentro de un dashboard.
 *
 * Lo que NO cambia entre ambos es la accesibilidad, que es la misma en los dos
 * sitios porque es requisito, no estilo:
 *  - `<label>` real asociado por `htmlFor`, nunca un placeholder haciendo de
 *    etiqueta (desaparece al escribir y no lo lee ningún lector de pantalla);
 *  - `aria-invalid` cuando hay error y `aria-describedby` apuntando a la vez a
 *    la ayuda y al mensaje de error;
 *  - el error va en un `role="alert"`, así que se anuncia en cuanto aparece;
 *  - el borde de los controles usa `edge-strong` (3,04:1 sobre la superficie),
 *    que es lo que exige WCAG 1.4.11 para identificar un componente.
 *
 * Dos clases se corrigieron por el mismo motivo que QA-018 en el panel, con
 * los ratios recalculados sobre los tokens exactos:
 *  - `placeholder:text-faint/70` componía #657081 sobre `night` → **3,73:1**,
 *    por debajo del 4,5:1 de WCAG 1.4.3. Hoy ningún campo declara
 *    `placeholder` —la etiqueta es un `<label>` real— así que el defecto era
 *    latente; con `faint` puro son **6,39:1** y deja de serlo.
 *  - `hover:border-ice/60` componía #516C85 → **3,42:1**, prácticamente el
 *    mismo valor que el borde en reposo (3,40:1): el hover no comunicaba nada.
 *    Con `ice` sin transparencia son **7,44:1**.
 */

const CLASES_CONTROL =
  'w-full rounded-sm border border-edge-strong bg-night/60 px-4 py-3 font-sans text-base text-parchment transition-colors placeholder:text-faint hover:border-ice focus:border-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-rust';

function descritoPor(id: string, ayuda?: string, error?: string): string | undefined {
  return (
    [ayuda ? `${id}-ayuda` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined
  );
}

function Envoltorio({
  id,
  etiqueta,
  ayuda,
  error,
  requerido,
  children,
  className,
}: {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  requerido?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label
        htmlFor={id}
        className="font-sans text-sm font-medium tracking-wide text-parchment-dim"
      >
        {etiqueta}
        {requerido ? (
          <>
            <span aria-hidden="true" className="ml-1 text-ice">
              *
            </span>
            <span className="sr-only"> (obligatorio)</span>
          </>
        ) : null}
      </label>

      {children}

      {ayuda ? (
        <p id={`${id}-ayuda`} className="font-sans text-xs text-faint">
          {ayuda}
        </p>
      ) : null}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-start gap-2 font-sans text-xs text-rust"
        >
          <span aria-hidden="true">&#9650;</span>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type CampoPublicoProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  contenedorClassName?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'>;

export function CampoPublico({
  id,
  etiqueta,
  ayuda,
  error,
  contenedorClassName,
  ...resto
}: CampoPublicoProps) {
  return (
    <Envoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
      className={contenedorClassName}
    >
      <input
        id={id}
        className={CLASES_CONTROL}
        aria-invalid={error ? true : undefined}
        aria-describedby={descritoPor(id, ayuda, error)}
        {...resto}
      />
    </Envoltorio>
  );
}

export type AreaPublicaProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  contenedorClassName?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'id'>;

export function AreaPublica({
  id,
  etiqueta,
  ayuda,
  error,
  contenedorClassName,
  ...resto
}: AreaPublicaProps) {
  return (
    <Envoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
      className={contenedorClassName}
    >
      <textarea
        id={id}
        rows={resto.rows ?? 6}
        className={cn(CLASES_CONTROL, 'resize-y leading-relaxed')}
        aria-invalid={error ? true : undefined}
        aria-describedby={descritoPor(id, ayuda, error)}
        {...resto}
      />
    </Envoltorio>
  );
}
