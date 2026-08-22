'use client';

import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { MediaFolder } from '@/lib/constants';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { subirMedio } from '@/server/actions/media';
import { CampoTexto } from './campos';
import { useAccion } from './usar-accion';

/**
 * Subir, reemplazar y quitar una imagen, con vista previa antes de guardar
 * (brief §5).
 *
 * El componente es controlado: expone el id del `MediaAsset` y deja que el
 * formulario padre lo guarde con el resto de los campos. Quitar la imagen aqui
 * NO borra el archivo: solo desasocia. El borrado real vive en /admin/medios,
 * donde antes se muestra cuantas entidades lo usan.
 *
 * `error` existe por QA-012. El id de la imagen viaja en un `<input hidden>`,
 * asi que un error de validacion sobre ese campo no tenia donde pintarse y el
 * formulario fallaba en silencio. Ahora el mensaje se muestra AQUI, junto al
 * control que hay que corregir, y con `role="alert"` para que un lector de
 * pantalla lo anuncie sin esperar a que el foco pase por encima.
 */

export type ImagenActual = {
  id: string;
  url: string;
  alt: string | null;
  width?: number | null;
  height?: number | null;
} | null;

type Props = {
  etiqueta: string;
  ayuda?: string;
  folder: MediaFolder;
  imagenActual: ImagenActual;
  onCambio: (mediaId: string | null, imagen: ImagenActual) => void;
  /** Mensaje de validación del formulario padre (por ejemplo, portada obligatoria). */
  error?: string | null;
};

const ACEPTADOS = ALLOWED_IMAGE_MIME_TYPES.join(',');

export function SelectorDeImagen({
  etiqueta,
  ayuda,
  folder,
  imagenActual,
  onCambio,
  error: errorExterno = null,
}: Props) {
  const { pendiente, ejecutar } = useAccion();
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * Archivo elegido y su URL de vista previa viajan JUNTOS en un solo estado.
   * Crear la URL en el manejador (y no en un efecto) evita el render en cascada
   * que provoca llamar a `setState` dentro de `useEffect`.
   */
  const [seleccion, setSeleccion] = useState<{ archivo: File; previa: string } | null>(
    null
  );
  const [alt, setAlt] = useState('');
  const [reemplazar, setReemplazar] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const archivo = seleccion?.archivo ?? null;
  const previa = seleccion?.previa ?? null;
  const mensajeDeError = error ?? errorExterno;
  const idDelControl = `imagen-${folder}-${etiqueta.replace(/\s+/g, '-').toLowerCase()}`;

  // Solo limpieza al desmontar: sin `setState`, asi que no genera cascada.
  useEffect(() => {
    return () => {
      if (previa) URL.revokeObjectURL(previa);
    };
  }, [previa]);

  function elegir(nuevo: File | null) {
    setError(null);

    // La URL de objeto anterior se libera de inmediato: si no, el navegador
    // retiene el blob completo en memoria.
    if (seleccion) URL.revokeObjectURL(seleccion.previa);

    if (!nuevo) {
      setSeleccion(null);
      return;
    }

    // Validacion temprana solo para dar feedback: el servidor revalida todo.
    if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(nuevo.type)) {
      setError('Formato no permitido. Usa JPG, PNG, WebP, AVIF o SVG.');
      setSeleccion(null);
      return;
    }

    if (nuevo.size > MAX_IMAGE_BYTES) {
      setError('La imagen no puede superar los 5 MB.');
      setSeleccion(null);
      return;
    }

    setSeleccion({ archivo: nuevo, previa: URL.createObjectURL(nuevo) });
    if (alt === '') setAlt(imagenActual?.alt ?? '');
  }

  async function subir() {
    if (!archivo) {
      setError('Selecciona una imagen antes de subir.');
      return;
    }

    const formData = new FormData();
    formData.set('file', archivo);
    formData.set('kind', 'IMAGE');
    formData.set('folder', folder);
    formData.set('alt', alt);

    if (imagenActual && reemplazar) {
      formData.set('replacesId', imagenActual.id);
    }

    await ejecutar(() => subirMedio(formData), {
      refrescar: false,
      alExito: (medio) => {
        if (!medio) return;
        onCambio(medio.id, {
          id: medio.id,
          url: medio.url,
          alt: medio.alt,
          width: medio.width,
          height: medio.height,
        });
        if (seleccion) URL.revokeObjectURL(seleccion.previa);
        setSeleccion(null);
        if (inputRef.current) inputRef.current.value = '';
      },
    });
  }

  const urlVisible = previa ?? imagenActual?.url ?? null;

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-md border bg-surface p-4',
        // El borde también cambia: el color del texto no puede ser el único
        // portador del estado de error (WCAG 1.4.1).
        mensajeDeError ? 'border-rust' : 'border-edge'
      )}
    >
      <p className="font-sans text-sm font-medium text-parchment">{etiqueta}</p>
      {ayuda ? <p className="text-xs leading-relaxed text-faint">{ayuda}</p> : null}

      {urlVisible ? (
        <div className="relative h-40 w-full overflow-hidden rounded-sm border border-edge bg-raised">
          {/* `unoptimized` en la vista previa local: es un blob del navegador. */}
          <Image
            src={urlVisible}
            alt={imagenActual?.alt ?? 'Vista previa de la imagen seleccionada'}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-contain"
            unoptimized={Boolean(previa)}
          />
        </div>
      ) : (
        <p className="flex items-center justify-center gap-2 rounded-sm border border-dashed border-edge-strong px-3 py-6 text-center text-xs text-muted">
          <ImageOff aria-hidden="true" className="size-4 text-faint" />
          Todavía no hay imagen.
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACEPTADOS}
        onChange={(evento) => elegir(evento.target.files?.[0] ?? null)}
        className="w-full rounded-md border border-edge-strong bg-raised px-3 py-1.5 text-xs text-parchment file:mr-3 file:cursor-pointer file:rounded-sm file:border-0 file:bg-edge file:px-3 file:py-1 file:font-sans file:text-xs file:font-medium file:text-parchment"
        aria-label={`Elegir archivo para ${etiqueta}`}
      />

      {archivo ? (
        <>
          <CampoTexto
            id={`alt-${folder}-${etiqueta.replace(/\s+/g, '-').toLowerCase()}`}
            etiqueta="Texto alternativo"
            ayuda="Describe la imagen para quien usa lector de pantalla. Obligatorio."
            value={alt}
            onChange={(evento) => setAlt(evento.target.value)}
            required
          />

          {imagenActual ? (
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
              <input
                type="checkbox"
                checked={reemplazar}
                onChange={(evento) => setReemplazar(evento.target.checked)}
                className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--color-ice)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
              />
              Reemplazar el archivo actual (se borra del almacenamiento para no dejar
              huérfanos).
            </label>
          ) : null}
        </>
      ) : null}

      {mensajeDeError ? (
        <p
          id={`${idDelControl}-error`}
          role="alert"
          className="text-xs font-medium text-rust"
        >
          {mensajeDeError}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button onClick={subir} cargando={pendiente} disabled={!archivo}>
          {imagenActual && reemplazar ? 'Reemplazar imagen' : 'Subir imagen'}
        </Button>

        {imagenActual ? (
          <Button variant="outline" onClick={() => onCambio(null, null)}>
            Quitar del contenido
          </Button>
        ) : null}
      </div>
    </div>
  );
}
