import { cn } from '@/lib/utils';

/**
 * Tratamiento de las runas: ACENTO SECUNDARIO, nunca protagonista (§1).
 *
 * Regla que se aplica sin excepción en todo el sitio: si una runa aparece por
 * decisión de diseño y no porque el dueño la haya escrito como contenido,
 * lleva `aria-hidden="true"` y no aporta nada al árbol de accesibilidad.
 *
 * El repertorio se limita a cuatro glifos del Futhark antiguo, elegidos por su
 * geometría (líneas rectas, sin ornamento) y no por su significado esotérico:
 *   ᛝ (ingwaz) · ᛟ (othala) · ᚦ (thurisaz) · ᛉ (algiz)
 */

export const RUNAS = {
  ingwaz: 'ᛝ',
  othala: 'ᛟ',
  thurisaz: 'ᚦ',
  algiz: 'ᛉ',
} as const;

export type NombreDeRuna = keyof typeof RUNAS;

/**
 * Separador de sección: una hairline que se abre para dejar pasar una runa.
 * Es el uso más visible que se le da, y aun así queda por debajo del cuerpo
 * de texto en peso visual.
 */
export function RuneDivider({
  runa = 'ingwaz',
  className,
}: {
  runa?: NombreDeRuna;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex select-none items-center gap-4 text-ice/40', className)}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-edge" />
      <span className="text-sm leading-none">{RUNAS[runa]}</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-edge" />
    </div>
  );
}

/**
 * Marca de agua: una runa enorme, casi invisible, detrás del contenido.
 * A 3% de opacidad sobre un fondo oscuro es una textura, no un dibujo.
 * Cuesta cero bytes de red porque es un glifo, no una imagen.
 */
export function RuneWatermark({
  runa = 'othala',
  className,
}: {
  runa?: NombreDeRuna;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute select-none font-display leading-none text-parchment/[0.035]',
        className
      )}
    >
      {RUNAS[runa]}
    </span>
  );
}

/** Viñeta rúnica para listas de logros. Sustituye al bullet redondo por defecto. */
export function RuneBullet({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-[0.45em] shrink-0 select-none text-[0.6rem] leading-none text-ice/70',
        className
      )}
    >
      {RUNAS.algiz}
    </span>
  );
}
