'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Diálogo modal del panel (Radix + shadcn/ui).
 *
 * Radix aporta lo que un `<div>` con `position: fixed` nunca da gratis: trampa
 * de foco correcta, `aria-modal`, cierre con Escape, restauración del foco al
 * disparador y bloqueo del scroll de fondo.
 *
 * Se usa sobre todo para CONFIRMAR borrados. `window.confirm()` funciona, pero
 * no se puede estilar, no dice qué se va a perder y en algunos navegadores
 * móviles aparece como un aviso de "esta página dice…" que la gente cierra sin
 * leer.
 */

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  ...resto
}: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-night/80 backdrop-blur-sm data-[state=open]:animate-[overlay-in_150ms_ease-out]" />
      <DialogPrimitive.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-md border border-edge bg-surface p-6 data-[state=open]:animate-[dialog-in_150ms_var(--ease-nordic)]',
          className
        )}
        {...resto}
      >
        {children}

        <DialogPrimitive.Close className="absolute top-4 right-4 rounded-sm p-1 text-faint transition-colors hover:text-parchment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright">
          <X aria-hidden="true" className="size-4" />
          <span className="sr-only">Cerrar</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className,
  ...resto
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5 pr-8', className)} {...resto} />;
}

export function DialogTitle({
  className,
  ...resto
}: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn('font-sans text-base font-semibold text-parchment', className)}
      {...resto}
    />
  );
}

export function DialogDescription({
  className,
  ...resto
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('text-sm leading-relaxed text-muted text-pretty', className)}
      {...resto}
    />
  );
}

export function DialogFooter({
  className,
  ...resto
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-wrap justify-end gap-2 pt-2', className)} {...resto} />
  );
}
