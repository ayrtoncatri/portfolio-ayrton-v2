'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { MediaFolder } from '@/lib/constants';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/lib/constants';
import { subirMedio } from '@/server/actions/media';
import { Boton } from './boton';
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
};

const ACEPTADOS = ALLOWED_IMAGE_MIME_TYPES.join(',');

export function SelectorDeImagen({
  etiqueta,
  ayuda,
  folder,
  imagenActual,
  onCambio,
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
    <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-4">
      <p className="text-sm font-medium text-parchment/90">{etiqueta}</p>
      {ayuda ? <p className="text-xs text-parchment/50">{ayuda}</p> : null}

      {urlVisible ? (
        <div className="relative h-40 w-full overflow-hidden rounded-md border border-white/10 bg-black/40">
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
        <p className="rounded-md border border-dashed border-white/15 px-3 py-6 text-center text-xs text-parchment/40">
          Todavía no hay imagen.
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACEPTADOS}
        onChange={(evento) => elegir(evento.target.files?.[0] ?? null)}
        className="text-xs file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-parchment"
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
            <label className="flex items-start gap-2 text-xs text-parchment/70">
              <input
                type="checkbox"
                checked={reemplazar}
                onChange={(evento) => setReemplazar(evento.target.checked)}
                className="mt-0.5 size-4 accent-[var(--color-ice)]"
              />
              Reemplazar el archivo actual (se borra del almacenamiento para no dejar
              huérfanos).
            </label>
          ) : null}
        </>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Boton onClick={subir} cargando={pendiente} disabled={!archivo}>
          {imagenActual && reemplazar ? 'Reemplazar imagen' : 'Subir imagen'}
        </Boton>

        {imagenActual ? (
          <Boton variante="secundario" onClick={() => onCambio(null, null)}>
            Quitar del contenido
          </Boton>
        ) : null}
      </div>
    </div>
  );
}
