'use client';

import type { ButtonHTMLAttributes } from 'react';

/**
 * Boton del panel. Tres variantes, sin libreria externa.
 * `ui-designer` puede sustituirlo por shadcn/ui manteniendo la firma.
 */

type Variante = 'primario' | 'secundario' | 'peligro';

const CLASES: Record<Variante, string> = {
  primario: 'bg-ice text-boreal hover:bg-ice/85',
  secundario: 'border border-white/20 text-parchment hover:bg-white/10',
  peligro: 'border border-red-400/60 text-red-200 hover:bg-red-500/15',
};

type Props = {
  variante?: Variante;
  cargando?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function Boton({
  variante = 'primario',
  cargando = false,
  disabled,
  children,
  className,
  ...resto
}: Props) {
  return (
    <button
      type={resto.type ?? 'button'}
      // `aria-busy` avisa a los lectores de pantalla de que la accion esta en curso.
      aria-busy={cargando || undefined}
      disabled={disabled || cargando}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${CLASES[variante]} ${className ?? ''}`}
      {...resto}
    >
      {cargando ? 'Guardando…' : children}
    </button>
  );
}
