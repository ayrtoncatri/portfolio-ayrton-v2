'use client';

import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import type { FieldError } from 'react-hook-form';
import { Field, FieldGroup, idsDescriptivos, Label } from '@/components/ui/field';
import { Input, Select as SelectUI, Textarea } from '@/components/ui/input';

/**
 * Primitivas de formulario del panel.
 *
 * Mantienen la firma en español que ya usan los formularios y delegan la
 * presentación y el cableado de accesibilidad en `@/components/ui/*`
 * (shadcn/ui). Una sola fuente para `label` + `aria-describedby` + `role=alert`.
 *
 * Estos componentes NO declaran `ref`: en React 19 `ref` es una prop normal de
 * los componentes de función, así que el `ref` que inyecta `register()` de
 * React Hook Form viaja dentro de `...resto` y llega intacto al control nativo.
 */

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
  className?: string;
  children: ReactNode;
};

export function CampoEnvoltorio({
  id,
  etiqueta,
  ayuda,
  error,
  requerido,
  className,
  children,
}: EnvoltorioProps) {
  return (
    <Field
      id={id}
      label={etiqueta}
      hint={ayuda}
      error={mensajeDeError(error)}
      required={requerido}
      className={className}
    >
      {children}
    </Field>
  );
}

type CampoTextoProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: ErrorDeCampo;
  contenedorClassName?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

export function CampoTexto({
  id,
  etiqueta,
  ayuda,
  error,
  contenedorClassName,
  ...resto
}: CampoTextoProps) {
  const mensaje = mensajeDeError(error);

  return (
    <CampoEnvoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
      className={contenedorClassName}
    >
      <Input
        id={id}
        aria-invalid={mensaje ? true : undefined}
        aria-describedby={idsDescriptivos(id, ayuda, mensaje)}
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
  contenedorClassName?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>;

export function CampoArea({
  id,
  etiqueta,
  ayuda,
  error,
  contenedorClassName,
  ...resto
}: CampoAreaProps) {
  const mensaje = mensajeDeError(error);

  return (
    <CampoEnvoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
      className={contenedorClassName}
    >
      <Textarea
        id={id}
        rows={resto.rows ?? 5}
        aria-invalid={mensaje ? true : undefined}
        aria-describedby={idsDescriptivos(id, ayuda, mensaje)}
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
  contenedorClassName?: string;
  opciones: { valor: string; texto: string }[];
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>;

export function CampoSelect({
  id,
  etiqueta,
  ayuda,
  error,
  opciones,
  contenedorClassName,
  ...resto
}: CampoSelectProps) {
  const mensaje = mensajeDeError(error);

  return (
    <CampoEnvoltorio
      id={id}
      etiqueta={etiqueta}
      ayuda={ayuda}
      error={error}
      requerido={resto.required}
      className={contenedorClassName}
    >
      <SelectUI
        id={id}
        aria-invalid={mensaje ? true : undefined}
        aria-describedby={idsDescriptivos(id, ayuda, mensaje)}
        {...resto}
      >
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor} className="bg-carbon">
            {opcion.texto}
          </option>
        ))}
      </SelectUI>
    </CampoEnvoltorio>
  );
}

type CampoCheckboxProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'>;

/**
 * Casilla booleana.
 *
 * Sigue siendo un `<input type="checkbox">` nativo: se anuncia solo, entra en
 * el orden de tabulación sin ayuda y responde a la barra espaciadora. Lo único
 * que se estiliza es el color de acento y el anillo de foco.
 */
export function CampoCheckbox({ id, etiqueta, ayuda, ...resto }: CampoCheckboxProps) {
  return (
    <div className="flex items-start gap-2.5">
      <input
        id={id}
        type="checkbox"
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--color-ice)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
        {...resto}
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <Label htmlFor={id} className="cursor-pointer leading-tight">
          {etiqueta}
        </Label>
        {ayuda ? (
          <p id={`${id}-ayuda`} className="text-xs leading-relaxed text-faint">
            {ayuda}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Agrupación temática dentro de un formulario. Es un `<fieldset>` real. */
export function Fieldset({
  titulo,
  descripcion,
  children,
  className,
}: {
  titulo: string;
  descripcion?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <FieldGroup title={titulo} description={descripcion} className={className}>
      {children}
    </FieldGroup>
  );
}
