'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Botón del panel, patrón shadcn/ui (cva + `asChild` con Radix Slot).
 *
 * Comparte los tokens de color del sitio público, pero NO su lenguaje visual:
 * aquí manda la densidad y el reconocimiento inmediato de la acción, no la
 * atmósfera. Altura fija de 36 px (`h-9`), radio de 6 px y jerarquía por
 * relleno, no por brillo.
 *
 * Contraste verificado sobre la paleta real:
 *   default      `night` sobre `ice`            →  7,44:1  (AAA)
 *   secondary    `parchment` sobre `raised`     → 12,03:1  (AAA)
 *   outline      `parchment` sobre `night`      → 14,51:1  (AAA)
 *   ghost        `muted` sobre `night`          →  8,93:1  (AAA)
 *   destructive  `night` sobre `rust`           →  9,40:1  (AAA)
 *   link         `ice-bright` sobre `night`     →  9,80:1  (AAA)
 *
 * `cargando` bloquea el botón: es la defensa contra el doble envío, y va
 * acompañada de `aria-busy` para que un lector de pantalla lo anuncie.
 */
const botonVariantes = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-sans font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-ice text-night hover:bg-ice-bright',
        secondary: 'bg-raised text-parchment hover:bg-edge',
        outline:
          'border border-edge-strong bg-transparent text-parchment hover:border-ice hover:text-ice-bright',
        ghost: 'text-muted hover:bg-raised hover:text-parchment',
        destructive: 'bg-rust text-night hover:bg-rust/85',
        'destructive-outline':
          'border border-rust/50 text-rust hover:border-rust hover:bg-rust/10',
        link: 'text-ice-bright underline decoration-ice/40 underline-offset-4 hover:decoration-ice-bright',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        default: 'h-9 px-4 text-sm',
        lg: 'h-10 px-6 text-sm',
        icon: 'size-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof botonVariantes> & {
    /** Renderiza el hijo en lugar de un `<button>` (por ejemplo, un `<Link>`). */
    asChild?: boolean;
    /** Bloquea el botón y muestra el spinner. Evita el doble envío. */
    cargando?: boolean;
    /** Texto mientras `cargando`. Por defecto conserva el contenido original. */
    textoDeCarga?: string;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  cargando = false,
  textoDeCarga,
  disabled,
  children,
  type,
  ...resto
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      // Un `<button>` dentro de un `<form>` sin `type` envía el formulario.
      // Aquí el valor por defecto es explícito para que nunca sea un accidente.
      {...(asChild ? {} : { type: type ?? 'button' })}
      data-slot="button"
      className={cn(botonVariantes({ variant, size }), className)}
      disabled={asChild ? undefined : disabled || cargando}
      aria-busy={cargando || undefined}
      {...resto}
    >
      {cargando ? (
        <>
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          {textoDeCarga ?? children}
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export { botonVariantes };
