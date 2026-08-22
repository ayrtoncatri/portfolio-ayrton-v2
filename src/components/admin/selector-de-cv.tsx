'use client';

import { useRef, useState } from 'react';
import { ALLOWED_DOCUMENT_MIME_TYPES, MAX_DOCUMENT_BYTES } from '@/lib/constants';
import { reemplazarCv } from '@/server/actions/media';
import { Alert } from '@/components/ui/alert';
import { Boton } from './boton';
import { useAccion } from './usar-accion';

/**
 * Reemplazo del CV en PDF (brief §5 y §6).
 *
 * Usa EXACTAMENTE el mismo mecanismo de storage que las imagenes: cambia el
 * `kind` a DOCUMENT y la carpeta a `documents`. Al reemplazar, el PDF anterior
 * se borra del almacenamiento y el `MediaAsset` conserva su id, asi que la
 * ruta publica `/api/cv` sigue funcionando sin tocar ningun enlace.
 */
export function SelectorDeCv({
  cvActual,
  actualizadoEn,
}: {
  cvActual: { id: string; url: string } | null;
  actualizadoEn: string | null;
}) {
  const { pendiente, ejecutar } = useAccion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  function elegir(nuevo: File | null) {
    setError(null);

    if (!nuevo) {
      setArchivo(null);
      return;
    }

    if (!(ALLOWED_DOCUMENT_MIME_TYPES as readonly string[]).includes(nuevo.type)) {
      setError('Solo se permiten archivos PDF.');
      setArchivo(null);
      return;
    }

    if (nuevo.size > MAX_DOCUMENT_BYTES) {
      setError('El archivo no puede superar los 10 MB.');
      setArchivo(null);
      return;
    }

    setArchivo(nuevo);
  }

  async function subir() {
    if (!archivo) {
      setError('Selecciona el PDF del CV.');
      return;
    }

    const formData = new FormData();
    formData.set('file', archivo);

    await ejecutar(() => reemplazarCv(formData), {
      alExito: () => {
        setArchivo(null);
        if (inputRef.current) inputRef.current.value = '';
      },
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-edge bg-surface p-4">
      {cvActual ? (
        <p className="text-sm text-parchment-dim">
          CV vigente:{' '}
          <a
            href="/api/cv"
            className="rounded-sm text-ice-bright underline decoration-ice/40 underline-offset-4 hover:decoration-ice-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
            target="_blank"
            rel="noreferrer"
          >
            descargar
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
          {actualizadoEn ? (
            <span className="text-faint">
              {' '}
              · actualizado el {new Date(actualizadoEn).toLocaleDateString('es-CL')}
            </span>
          ) : null}
        </p>
      ) : (
        <Alert variant="warning" title="Todavía no hay CV cargado">
          El botón de descarga del hero y del pie apunta a /api/cv, que hoy devuelve 404.
        </Alert>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={(evento) => elegir(evento.target.files?.[0] ?? null)}
        className="w-full rounded-md border border-edge-strong bg-raised px-3 py-1.5 text-xs text-parchment file:mr-3 file:cursor-pointer file:rounded-sm file:border-0 file:bg-edge file:px-3 file:py-1 file:font-sans file:text-xs file:font-medium file:text-parchment"
        aria-label="Elegir el PDF del CV"
      />

      {archivo ? (
        <p className="text-xs text-muted">
          Se subirá: {archivo.name} ({Math.round(archivo.size / 1024)} KB)
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs font-medium text-rust">
          {error}
        </p>
      ) : null}

      <div>
        <Boton onClick={subir} cargando={pendiente} disabled={!archivo}>
          {cvActual ? 'Reemplazar CV' : 'Subir CV'}
        </Boton>
      </div>
    </div>
  );
}
