import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Distintivo de estado del panel.
 *
 * El color NUNCA es el único portador de significado (WCAG 1.4.1): cada
 * distintivo lleva su texto, y donde el texto no basta se acompaña de un punto
 * o de un icono. "Publicado" en verde y "Borrador" en ámbar se distinguen
 * leyéndolos, no mirándolos.
 *
 * Contraste sobre `surface` (fondo de tarjeta):
 *   neutral  `muted`      → 5,86:1   (AA)
 *   success  `moss`       → 7,29:1   (AAA)
 *   warning  `ember`      → 7,77:1   (AAA)
 *   danger   `rust`       → 6,17:1   (AA)
 *   accent   `ice-bright` → 6,43:1   (AA)
 */
const badgeVariantes = cva(
  'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-sans text-[0.6875rem] leading-5 font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        neutral: 'border-edge text-muted',
        success: 'border-moss/40 bg-moss/10 text-moss',
        warning: 'border-ember/40 bg-ember/10 text-ember',
        danger: 'border-rust/40 bg-rust/10 text-rust',
        accent: 'border-ice/40 bg-ice/10 text-ice-bright',
      },
    },
    defaultVariants: { variant: 'neutral' },
  }
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariantes> & {
    /** Dibuja un punto del color de la variante antes del texto. */
    conPunto?: boolean;
  };

export function Badge({
  className,
  variant,
  conPunto = false,
  children,
  ...resto
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariantes({ variant }), className)}
      {...resto}
    >
      {conPunto ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
}

export { badgeVariantes };
