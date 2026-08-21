import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { RUNAS } from './runas';

/**
 * Estado vacío del sitio público.
 *
 * Nunca se deja un hueco. Si una sección no tiene contenido cargado, se dice
 * con claridad y sin culpar al visitante. El texto es específico de cada
 * sección: "todavía no hay proyectos publicados" informa, "no hay datos" no.
 */
export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  className,
}: {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-4 border border-dashed border-edge bg-surface/40 px-6 py-16 text-center',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="font-display text-3xl leading-none text-ice/30 select-none"
      >
        {RUNAS.ingwaz}
      </span>
      <p className="font-display text-h3 font-semibold text-parchment">{titulo}</p>
      {descripcion ? (
        <p className="max-w-md text-sm leading-relaxed text-muted text-pretty">
          {descripcion}
        </p>
      ) : null}
      {accion}
    </div>
  );
}
