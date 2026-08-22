import Image from 'next/image';
import { cn } from '@/lib/utils';
import { RUNAS } from './runas';

/**
 * Portada de un proyecto, con un estado sin imagen que es DELIBERADO.
 *
 * Tres de los proyectos publicados hoy no tienen portada. La respuesta no es un
 * hueco gris ni un "imagen no disponible": es una placa tipográfica con las
 * iniciales del proyecto sobre una retícula rúnica muy tenue. Ocupa exactamente
 * el mismo espacio que una foto, así que la cuadrícula de tarjetas no se
 * descompone y nadie percibe una ausencia, sino una decisión.
 */

export type ImagenDePortada = {
  url: string;
  alt: string | null;
  blurDataUrl?: string | null;
} | null;

function iniciales(titulo: string): string {
  const palabras = titulo
    .replace(/[[\]]/g, '')
    .split(/[\s–—-]+/)
    .map((palabra) => palabra.trim())
    .filter((palabra) => palabra.length > 1);

  const letras = palabras
    .slice(0, 2)
    .map((palabra) => palabra[0]?.toUpperCase() ?? '')
    .join('');

  return letras || (titulo[0]?.toUpperCase() ?? RUNAS.ingwaz);
}

type Props = {
  titulo: string;
  categoria: string;
  imagen: ImagenDePortada;
  /** `true` solo para la primera tarjeta visible: marca el LCP. */
  prioridad?: boolean;
  /** `sizes` de `next/image`. Obligatorio para no servir un original enorme. */
  sizes: string;
  className?: string;
  /** Relación de aspecto de la caja. */
  proporcion?: 'tarjeta' | 'ancha';
};

export function PortadaDeProyecto({
  titulo,
  categoria,
  imagen,
  prioridad = false,
  sizes,
  className,
  proporcion = 'tarjeta',
}: Props) {
  const clasesCaja = cn(
    'relative w-full overflow-hidden border-b border-hairline bg-surface',
    proporcion === 'tarjeta' ? 'aspect-[16/10]' : 'aspect-[21/9]',
    className
  );

  if (imagen) {
    return (
      <div className={clasesCaja}>
        <Image
          src={imagen.url}
          // El `alt` describe el contenido de la portada. Si el dueño no lo
          // escribió, se compone uno útil en vez de dejarlo vacío.
          alt={imagen.alt ?? `Vista previa del proyecto ${titulo}`}
          fill
          sizes={sizes}
          priority={prioridad}
          quality={70}
          className="object-cover transition-transform duration-500 ease-[var(--ease-nordic)] group-hover:scale-[1.02]"
          {...(imagen.blurDataUrl
            ? { placeholder: 'blur' as const, blurDataURL: imagen.blurDataUrl }
            : {})}
        />
      </div>
    );
  }

  return (
    <div className={clasesCaja}>
      {/* Retícula diagonal muy tenue, dibujada con degradados: 0 bytes de red. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.5] [background-image:repeating-linear-gradient(135deg,var(--color-hairline)_0px,var(--color-hairline)_1px,transparent_1px,transparent_10px)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,var(--color-raised)_0%,transparent_70%)]"
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <span
          aria-hidden="true"
          className="font-display text-5xl leading-none font-semibold tracking-tight text-parchment/25 select-none sm:text-6xl"
        >
          {iniciales(titulo)}
        </span>
        <span
          aria-hidden="true"
          className="font-sans text-[0.65rem] tracking-[0.24em] uppercase text-faint/70 select-none"
        >
          {categoria}
        </span>
      </div>

      <span
        aria-hidden="true"
        className="absolute right-4 bottom-3 font-display text-xl leading-none text-ice/20 select-none"
      >
        {RUNAS.thurisaz}
      </span>
    </div>
  );
}
