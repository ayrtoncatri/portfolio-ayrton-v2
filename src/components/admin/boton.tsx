'use client';

import type { ButtonHTMLAttributes } from 'react';
import { Button } from '@/components/ui/button';

/**
 * Botón del panel.
 *
 * Es un envoltorio delgado sobre `@/components/ui/button` (shadcn/ui) que
 * conserva la firma en español que ya usan todos los formularios: cambiar la
 * apariencia del panel no obligó a tocar ni un solo `onClick`.
 *
 * `cargando` bloquea el botón y muestra el spinner: es la defensa contra el
 * doble envío que pide el brief §5.
 */

type Variante = 'primario' | 'secundario' | 'peligro';
type Tamano = 'sm' | 'md' | 'lg';

const VARIANTES = {
  primario: 'default',
  secundario: 'outline',
  peligro: 'destructive-outline',
} as const;

const TAMANOS = {
  sm: 'sm',
  md: 'default',
  lg: 'lg',
} as const;

type Props = {
  variante?: Variante;
  tamano?: Tamano;
  cargando?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function Boton({
  variante = 'primario',
  tamano = 'md',
  cargando = false,
  ...resto
}: Props) {
  return (
    <Button
      variant={VARIANTES[variante]}
      size={TAMANOS[tamano]}
      cargando={cargando}
      {...resto}
    />
  );
}
