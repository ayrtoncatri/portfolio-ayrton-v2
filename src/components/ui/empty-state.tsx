import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Estado vacío del panel.
 *
 * Nunca se deja un hueco (brief §6). Una lista sin elementos tiene que decir
 * TRES cosas: qué debería haber aquí, por qué no hay nada todavía y cuál es el
 * siguiente paso. Un texto genérico tipo "sin datos" no cumple ninguna.
 */
export function EmptyState({
  icono: Icono = Inbox,
  titulo,
  descripcion,
  accion,
  className,
}: {
  icono?: LucideIcon;
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-md border border-dashed border-edge bg-surface/40 px-6 py-12 text-center',
        className
      )}
    >
      <Icono aria-hidden="true" className="size-6 text-faint" />
      <p className="font-sans text-sm font-semibold text-parchment">{titulo}</p>
      {descripcion ? (
        <p className="max-w-sm text-xs leading-relaxed text-faint text-pretty">
          {descripcion}
        </p>
      ) : null}
      {accion ? <div className="mt-1">{accion}</div> : null}
    </div>
  );
}
