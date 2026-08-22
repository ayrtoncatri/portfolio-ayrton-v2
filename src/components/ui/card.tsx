import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Tarjeta del panel (shadcn/ui). Es el contenedor por defecto de cualquier
 * bloque de información o formulario: superficie `surface`, borde `edge` y
 * radio de 6 px. Sin sombras: en un tema oscuro una sombra no se ve, solo
 * ensucia.
 */

export function Card({ className, ...resto }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'flex flex-col rounded-md border border-edge bg-surface text-parchment',
        className
      )}
      {...resto}
    />
  );
}

export function CardHeader({ className, ...resto }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 border-b border-hairline px-5 py-4',
        className
      )}
      {...resto}
    />
  );
}

export function CardHeaderText({ className, ...resto }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex min-w-0 flex-col gap-1', className)} {...resto} />;
}

export function CardTitle({ className, ...resto }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      data-slot="card-title"
      className={cn('font-sans text-sm font-semibold text-parchment', className)}
      {...resto}
    />
  );
}

export function CardDescription({
  className,
  ...resto
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="card-description"
      className={cn('text-xs leading-relaxed text-faint text-pretty', className)}
      {...resto}
    />
  );
}

export function CardContent({ className, ...resto }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-content" className={cn('p-5', className)} {...resto} />;
}

export function CardFooter({ className, ...resto }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex flex-wrap items-center gap-3 border-t border-hairline px-5 py-4',
        className
      )}
      {...resto}
    />
  );
}
