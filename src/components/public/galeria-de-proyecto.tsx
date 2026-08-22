import Image from 'next/image';
import { Reveal } from './reveal';

/**
 * Galería de un proyecto (`ProjectImage[]`).
 *
 * Cada imagen es una `<figure>` de verdad: si el dueño escribió un pie, va en
 * un `<figcaption>` asociado, no en un párrafo suelto debajo. El `alt` sale de
 * `altOverride` y, si está vacío, del `alt` del propio archivo; nunca queda
 * vacío por descuido, porque estas imágenes SON contenido.
 *
 * No hay lightbox ni carrusel a propósito: son dependencias, trampas de foco y
 * gestos táctiles que no aportan nada a tres o cuatro capturas de pantalla.
 */

export type ImagenDeGaleria = {
  id: string;
  altOverride: string | null;
  caption: string | null;
  media: {
    url: string;
    alt: string | null;
    width: number | null;
    height: number | null;
    blurDataUrl: string | null;
  };
};

export function GaleriaDeProyecto({
  imagenes,
  tituloDelProyecto,
}: {
  imagenes: ImagenDeGaleria[];
  tituloDelProyecto: string;
}) {
  if (imagenes.length === 0) return null;

  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {imagenes.map((imagen, indice) => {
        const alt =
          imagen.altOverride ??
          imagen.media.alt ??
          `Captura ${indice + 1} del proyecto ${tituloDelProyecto}`;

        return (
          <Reveal as="li" key={imagen.id} delay={Math.min(indice, 3) * 0.06}>
            <figure className="flex flex-col gap-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-edge bg-surface">
                <Image
                  src={imagen.media.url}
                  alt={alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  quality={72}
                  className="object-cover"
                  {...(imagen.media.blurDataUrl
                    ? {
                        placeholder: 'blur' as const,
                        blurDataURL: imagen.media.blurDataUrl,
                      }
                    : {})}
                />
              </div>

              {imagen.caption ? (
                <figcaption className="text-sm leading-relaxed text-faint text-pretty">
                  {imagen.caption}
                </figcaption>
              ) : null}
            </figure>
          </Reveal>
        );
      })}
    </ul>
  );
}
