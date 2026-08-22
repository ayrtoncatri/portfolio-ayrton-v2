import { cn } from '@/lib/utils';

/**
 * Ficha técnica de un proyecto: rol, cliente, año, categoría.
 *
 * Es una `<dl>` porque es literalmente una lista de pares término/definición.
 * Los campos vacíos NO se dibujan: una fila "Cliente: —" ocupa espacio y no
 * dice nada.
 */

export type DatoDeFicha = {
  termino: string;
  valor: string | null | undefined;
};

export function FichaDeProyecto({
  datos,
  className,
}: {
  datos: DatoDeFicha[];
  className?: string;
}) {
  const visibles = datos.filter(
    (dato): dato is { termino: string; valor: string } =>
      typeof dato.valor === 'string' && dato.valor.trim().length > 0
  );

  if (visibles.length === 0) return null;

  return (
    <dl
      className={cn('grid gap-px overflow-hidden border border-edge bg-edge', className)}
    >
      {visibles.map((dato) => (
        <div key={dato.termino} className="flex flex-col gap-1.5 bg-surface p-5">
          <dt className="font-sans text-eyebrow font-medium uppercase text-faint">
            {dato.termino}
          </dt>
          <dd className="font-sans text-sm text-parchment-dim text-pretty">
            {dato.valor}
          </dd>
        </div>
      ))}
    </dl>
  );
}
