import { cva, type VariantProps } from 'class-variance-authority';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Aviso persistente del panel (shadcn/ui `Alert`).
 *
 * A diferencia del toast, esto NO desaparece: se usa para estados que siguen
 * siendo verdad después de recargar («no hay CV cargado», «este proyecto no se
 * puede publicar sin portada»).
 *
 * `role` es deliberado: `alert` solo para lo que exige atención inmediata
 * (`danger`); el resto usa `status`, que un lector de pantalla anuncia sin
 * interrumpir lo que esté leyendo.
 */
const alertVariantes = cva('flex gap-3 rounded-md border px-4 py-3 text-sm', {
  variants: {
    variant: {
      info: 'border-ice/30 bg-ice/[0.07] text-parchment-dim',
      success: 'border-moss/35 bg-moss/[0.08] text-parchment-dim',
      warning: 'border-ember/35 bg-ember/[0.08] text-parchment-dim',
      danger: 'border-rust/40 bg-rust/[0.08] text-parchment-dim',
    },
  },
  defaultVariants: { variant: 'info' },
});

const ICONOS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
} as const;

const COLOR_DE_ICONO = {
  info: 'text-ice-bright',
  success: 'text-moss',
  warning: 'text-ember',
  danger: 'text-rust',
} as const;

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> &
  VariantProps<typeof alertVariantes> & {
    title?: ReactNode;
    children?: ReactNode;
  };

export function Alert({
  className,
  variant = 'info',
  title,
  children,
  ...resto
}: AlertProps) {
  const clave = variant ?? 'info';
  const Icono = ICONOS[clave];

  return (
    <div
      data-slot="alert"
      role={clave === 'danger' ? 'alert' : 'status'}
      className={cn(alertVariantes({ variant }), className)}
      {...resto}
    >
      <Icono
        aria-hidden="true"
        className={cn('mt-0.5 size-4 shrink-0', COLOR_DE_ICONO[clave])}
      />
      <div className="flex min-w-0 flex-col gap-1">
        {title ? (
          <p className="font-sans text-sm font-semibold text-parchment">{title}</p>
        ) : null}
        {children ? (
          <div className="text-xs leading-relaxed text-pretty">{children}</div>
        ) : null}
      </div>
    </div>
  );
}

export { alertVariantes };
