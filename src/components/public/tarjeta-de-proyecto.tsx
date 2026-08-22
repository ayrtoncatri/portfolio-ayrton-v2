import Link from 'next/link';
import type { ProyectoPublico } from '@/server/queries/projects';
import { ListaDeEtiquetas } from './etiquetas';
import { PortadaDeProyecto } from './portada-de-proyecto';

/**
 * Tarjeta de proyecto de la cuadrícula.
 *
 * Un solo enlace envuelve el bloque (no hay "enlaces anidados" ni un `onClick`
 * en un `div`), y el nombre accesible del enlace es el título del proyecto.
 * La ficha entera es un `<article>` con su encabezado propio, de forma que la
 * navegación por landmarks y por encabezados tenga sentido.
 */

type Props = {
  proyecto: ProyectoPublico;
  /** `true` en la primera tarjeta: es candidata a LCP. */
  prioridad?: boolean;
  sizes?: string;
};

export function TarjetaDeProyecto({
  proyecto,
  prioridad = false,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
}: Props) {
  const etiquetas = proyecto.tags.map((relacion) => relacion.tag.name);

  return (
    <article className="group flex h-full flex-col border border-edge bg-surface transition-colors duration-300 hover:border-edge-strong focus-within:border-ice">
      <Link
        href={`/proyectos/${proyecto.slug}`}
        className="flex h-full flex-col rounded-sm focus-visible:outline-none"
      >
        <PortadaDeProyecto
          titulo={proyecto.title}
          categoria={proyecto.category}
          imagen={
            proyecto.coverImage
              ? {
                  url: proyecto.coverImage.url,
                  alt: proyecto.coverImage.alt,
                  blurDataUrl: proyecto.coverImage.blurDataUrl,
                }
              : null
          }
          prioridad={prioridad}
          sizes={sizes}
        />

        <div className="flex flex-1 flex-col gap-4 p-6">
          <div className="flex items-center gap-3 font-sans text-xs tracking-[0.16em] uppercase text-faint">
            <span>{proyecto.year}</span>
            <span aria-hidden="true" className="h-px w-4 bg-edge-strong" />
            {/* `min-w-0` es obligatorio: sin el, un hijo flex no baja de su ancho
                de contenido y `truncate` no puede recortar, asi que la categoria
                empuja la tarjeta y desborda la pagina en pantallas angostas
                (QA-015: scroll horizontal en todos los moviles de 320-479 px). */}
            <span className="min-w-0 truncate">{proyecto.category}</span>
          </div>

          <h3 className="font-display text-h3 font-semibold text-parchment transition-colors group-hover:text-ice-bright text-balance">
            {proyecto.title}
          </h3>

          <p className="flex-1 text-sm leading-relaxed text-muted text-pretty">
            {proyecto.summary}
          </p>

          {etiquetas.length > 0 ? (
            <ListaDeEtiquetas
              etiquetas={etiquetas.slice(0, 4)}
              titulo={`Tecnologías de ${proyecto.title}`}
            />
          ) : null}

          <span
            aria-hidden="true"
            className="inline-flex items-center gap-2 font-sans text-sm font-medium text-ice"
          >
            Ver proyecto
            <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
