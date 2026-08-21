import { cn } from '@/lib/utils';

/**
 * Lista de tecnologías. Se renderiza como `<ul>` porque semánticamente ES una
 * lista, con una etiqueta accesible que explica de qué es la lista: un lector
 * de pantalla anunciando "lista, 6 elementos: Next.js, TypeScript…" sin
 * contexto no ayuda a nadie.
 */
export function ListaDeEtiquetas({
  etiquetas,
  titulo = 'Tecnologías',
  className,
}: {
  etiquetas: string[];
  titulo?: string;
  className?: string;
}) {
  if (etiquetas.length === 0) return null;

  return (
    <ul aria-label={titulo} className={cn('flex flex-wrap gap-2', className)}>
      {etiquetas.map((etiqueta) => (
        <li
          key={etiqueta}
          className="rounded-xs border border-edge bg-carbon px-2.5 py-1 font-mono text-xs tracking-tight text-muted"
        >
          {etiqueta}
        </li>
      ))}
    </ul>
  );
}

/** Pastilla suelta para metadatos (año, categoría, estado). */
export function Pastilla({
  children,
  tono = 'neutro',
  className,
}: {
  children: React.ReactNode;
  tono?: 'neutro' | 'acento' | 'disponible';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-xs px-2.5 py-1 font-sans text-xs font-medium tracking-wide uppercase',
        tono === 'neutro' && 'border border-edge text-faint',
        tono === 'acento' && 'border border-ice/40 text-ice',
        tono === 'disponible' && 'border border-moss/40 text-moss',
        className
      )}
    >
      {tono === 'disponible' ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-moss" />
      ) : null}
      {children}
    </span>
  );
}
