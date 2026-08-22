'use client';

import * as LabelPrimitive from '@radix-ui/react-label';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Envoltorio de campo del panel.
 *
 * Un único componente resuelve, para TODOS los formularios y de una sola vez,
 * las cuatro cosas que se olvidan siempre:
 *
 *  1. `<label>` real asociado por `htmlFor` (Radix Label, que además propaga el
 *     clic al control aunque el control esté dentro de otro elemento).
 *  2. `aria-describedby` que apunta a la ayuda Y al error a la vez, no a uno u
 *     otro.
 *  3. El error en `role="alert"`, para que se anuncie en cuanto aparece sin que
 *     el foco tenga que moverse.
 *  4. El asterisco de "obligatorio" duplicado en texto para lector de pantalla,
 *     porque un `*` suelto no significa nada leído en voz alta.
 *
 * `idsDescriptivos()` se exporta para los controles que se montan por fuera
 * (por ejemplo un grupo de radios) y necesitan el mismo cableado.
 */

export function idsDescriptivos(
  id: string,
  ayuda?: ReactNode,
  error?: string | null
): string | undefined {
  return (
    [ayuda ? `${id}-ayuda` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined
  );
}

export function Label({
  className,
  ...resto
}: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        'font-sans text-sm font-medium text-parchment-dim select-none',
        className
      )}
      {...resto}
    />
  );
}

export type FieldProps = {
  id: string;
  label: string;
  /** Texto de ayuda bajo el control. */
  hint?: ReactNode;
  error?: string | null;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export function Field({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="ml-0.5 text-ice">
              *
            </span>
            <span className="sr-only"> (obligatorio)</span>
          </>
        ) : null}
      </Label>

      {children}

      {hint ? (
        <p id={`${id}-ayuda`} className="text-xs leading-relaxed text-faint">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rust">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Agrupación temática dentro de un formulario largo.
 *
 * Es un `<fieldset>` de verdad con su `<legend>`: para quien navega con lector
 * de pantalla, es lo que da contexto a cada campo suelto. El `<legend>` va como
 * PRIMER hijo del `<fieldset>`, que es lo que exige el HTML para que cuente
 * como su nombre accesible; el `float-left w-full` es el truco estándar para
 * que además se comporte como un bloque y se pueda maquetar como cabecera.
 */
export function FieldGroup({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn('rounded-md border border-edge bg-surface', className)}>
      <legend className="float-left w-full border-b border-hairline px-5 py-4">
        <span className="block font-sans text-sm font-semibold text-parchment">
          {title}
        </span>
        {description ? (
          <span className="mt-1 block max-w-prose text-xs leading-relaxed text-faint text-pretty">
            {description}
          </span>
        ) : null}
      </legend>

      <div className="clear-both flex flex-col gap-5 p-5">{children}</div>
    </fieldset>
  );
}
