'use client';

import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import type { FieldError } from 'react-hook-form';

/**
 * Primitivas de formulario del panel.
 *
 * Sin dependencias de UI: son `<input>` nativos con etiqueta asociada,
 * `aria-invalid` y `aria-describedby`. Cumplen la accesibilidad minima del
 * brief §6 y `ui-designer` puede reemplazarlas por shadcn/ui sin tocar la
 * logica de los formularios.
 */

const CLASES_CONTROL =
  'w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm text-parchment placeholder:text-white/30 focus:border-ice focus:outline-none disabled:opacity-50';

type ErrorDeCampo = FieldError | { message?: string } | undefined;

function mensajeDeError(error: ErrorDeCampo): string | null {
  if (!error) return null;
  return typeof error.message === 'string' && error.message.length > 0
    ? error.message
    : 'Revisa este campo.';
}

type EnvoltorioProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: ErrorDeCampo;
  requerido?: boolean;
  children: ReactNode;
};

export function CampoEnvoltorio({
  id,
  etiqueta,
  ayuda,
  error,
  requerido,
  children,
}: EnvoltorioProps) {
  const mensaje = mensajeDeError(error);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-parchment/90">
        {etiqueta}
        {requerido ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {ayuda ? (
        <p id={`${id}-ayuda`} className="text-xs text-parchment/50">
          {ayuda}
        </p>
      ) : null}
      {mensaje ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-300">
          {mensaje}
        </p>
      ) : null}
    </div>
  );
}

type CampoTextoProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: ErrorDeCampo;
} & InputHTMLAttributes<HTMLInputElement>;

export function CampoTexto({ id, etiqueta, ayuda, error, ...resto }: CampoTextoProps) {
  return (
    <CampoEnvoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
    >
      <input
        id={id}
        className={CLASES_CONTROL}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [ayuda ? `${id}-ayuda` : null, error ? `${id}-error` : null]
            .filter(Boolean)
            .join(' ') || undefined
        }
        {...resto}
      />
    </CampoEnvoltorio>
  );
}

type CampoAreaProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: ErrorDeCampo;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function CampoArea({ id, etiqueta, ayuda, error, ...resto }: CampoAreaProps) {
  return (
    <CampoEnvoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
    >
      <textarea
        id={id}
        rows={resto.rows ?? 5}
        className={CLASES_CONTROL}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [ayuda ? `${id}-ayuda` : null, error ? `${id}-error` : null]
            .filter(Boolean)
            .join(' ') || undefined
        }
        {...resto}
      />
    </CampoEnvoltorio>
  );
}

type CampoSelectProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: ErrorDeCampo;
  opciones: { valor: string; texto: string }[];
} & SelectHTMLAttributes<HTMLSelectElement>;

export function CampoSelect({
  id,
  etiqueta,
  ayuda,
  error,
  opciones,
  ...resto
}: CampoSelectProps) {
  return (
    <CampoEnvoltorio id={id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <select
        id={id}
        className={CLASES_CONTROL}
        aria-invalid={error ? true : undefined}
        {...resto}
      >
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor} className="bg-carbon">
            {opcion.texto}
          </option>
        ))}
      </select>
    </CampoEnvoltorio>
  );
}

type CampoCheckboxProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function CampoCheckbox({ id, etiqueta, ayuda, ...resto }: CampoCheckboxProps) {
  return (
    <div className="flex items-start gap-2">
      <input
        id={id}
        type="checkbox"
        className="mt-1 size-4 accent-[var(--color-ice)]"
        {...resto}
      />
      <label htmlFor={id} className="text-sm text-parchment/90">
        {etiqueta}
        {ayuda ? <span className="block text-xs text-parchment/50">{ayuda}</span> : null}
      </label>
    </div>
  );
}

export function Fieldset({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.02] p-4">
      <legend className="px-1 text-sm font-semibold tracking-wide text-ice uppercase">
        {titulo}
      </legend>
      {descripcion ? <p className="text-xs text-parchment/50">{descripcion}</p> : null}
      {children}
    </fieldset>
  );
}
