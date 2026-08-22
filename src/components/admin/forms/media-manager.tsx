'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MEDIA_FOLDERS,
  type MediaFolder,
} from '@/lib/constants';
import {
  actualizarMetadatosDeMedio,
  borrarMedio,
  subirMedio,
} from '@/server/actions/media';
import { Boton } from '../boton';
import { CampoSelect, CampoTexto, Fieldset } from '../campos';
import { useAccion } from '../usar-accion';

/**
 * Gestor de medios (brief §5: subir, reemplazar, eliminar, con preview).
 *
 * El borrado muestra ANTES cuantas entidades usan el archivo
 * (docs/data-model.md §10, punto 8) y exige confirmar cuando hay referencias.
 */

export type MedioEnPanel = {
  id: string;
  url: string;
  kind: 'IMAGE' | 'DOCUMENT';
  mimeType: string;
  bytes: number;
  alt: string | null;
  title: string | null;
  folder: string;
  provider: string;
  referencias: number;
};

const OPCIONES_DE_CARPETA = MEDIA_FOLDERS.map((carpeta) => ({
  valor: carpeta,
  texto: carpeta,
}));

function pesoLegible(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Subidor() {
  const { pendiente, ejecutar } = useAccion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [alt, setAlt] = useState('');
  const [folder, setFolder] = useState<MediaFolder>('general');
  const [error, setError] = useState<string | null>(null);

  async function subir() {
    if (!archivo) {
      setError('Selecciona una imagen.');
      return;
    }

    const formData = new FormData();
    formData.set('file', archivo);
    formData.set('kind', 'IMAGE');
    formData.set('folder', folder);
    formData.set('alt', alt);

    const ok = await ejecutar(() => subirMedio(formData));

    if (ok) {
      setArchivo(null);
      setAlt('');
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <Fieldset titulo="Subir una imagen">
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_MIME_TYPES.join(',')}
        aria-label="Elegir imagen para subir"
        className="text-xs file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-parchment"
        onChange={(evento) => {
          const elegido = evento.target.files?.[0] ?? null;
          setError(null);

          if (elegido && elegido.size > MAX_IMAGE_BYTES) {
            setError('La imagen no puede superar los 5 MB.');
            setArchivo(null);
            return;
          }

          setArchivo(elegido);
        }}
      />

      <CampoSelect
        id="media-folder"
        etiqueta="Carpeta"
        opciones={OPCIONES_DE_CARPETA}
        value={folder}
        onChange={(evento) => setFolder(evento.target.value as MediaFolder)}
      />

      <CampoTexto
        id="media-alt"
        etiqueta="Texto alternativo"
        ayuda="Obligatorio para imágenes: describe lo que se ve."
        value={alt}
        onChange={(evento) => setAlt(evento.target.value)}
        required
      />

      {error ? (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      ) : null}

      <div>
        <Boton onClick={subir} cargando={pendiente} disabled={!archivo}>
          Subir
        </Boton>
      </div>
    </Fieldset>
  );
}

function FilaDeMedio({ medio }: { medio: MedioEnPanel }) {
  const { pendiente, ejecutar } = useAccion();
  const [alt, setAlt] = useState(medio.alt ?? '');
  const [title, setTitle] = useState(medio.title ?? '');

  return (
    <li className="flex flex-col gap-3 rounded-md border border-white/10 bg-white/[0.03] p-3 sm:flex-row">
      <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded border border-white/10 bg-black/40">
        {medio.kind === 'IMAGE' ? (
          <Image
            src={medio.url}
            alt={medio.alt ?? 'Archivo sin texto alternativo'}
            fill
            sizes="128px"
            className="object-contain"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-parchment/50">
            PDF
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="text-xs text-parchment/50">
          {medio.folder} · {medio.mimeType} · {pesoLegible(medio.bytes)} ·{' '}
          {medio.provider.toLowerCase()} ·{' '}
          {medio.referencias === 0
            ? 'sin usar'
            : `usado en ${medio.referencias} lugar(es)`}
        </p>

        <CampoTexto
          id={`alt-${medio.id}`}
          etiqueta="Texto alternativo"
          value={alt}
          onChange={(evento) => setAlt(evento.target.value)}
        />
        <CampoTexto
          id={`title-${medio.id}`}
          etiqueta="Título interno (opcional)"
          value={title}
          onChange={(evento) => setTitle(evento.target.value)}
        />

        <div className="flex flex-wrap gap-2">
          <Boton
            cargando={pendiente}
            onClick={() =>
              ejecutar(() =>
                actualizarMetadatosDeMedio(medio.id, {
                  alt: alt.trim() === '' ? null : alt.trim(),
                  title: title.trim() === '' ? null : title.trim(),
                })
              )
            }
          >
            Guardar datos
          </Boton>

          <Boton
            variante="peligro"
            cargando={pendiente}
            onClick={async () => {
              const aviso =
                medio.referencias > 0
                  ? `Este archivo se usa en ${medio.referencias} lugar(es). Al borrarlo, esos lugares quedarán sin imagen. ¿Continuar?`
                  : '¿Eliminar este archivo del almacenamiento?';

              if (!window.confirm(aviso)) return;

              await ejecutar(() => borrarMedio(medio.id, medio.referencias > 0));
            }}
          >
            Eliminar
          </Boton>
        </div>
      </div>
    </li>
  );
}

export function MediaManager({ medios }: { medios: MedioEnPanel[] }) {
  return (
    <div className="flex flex-col gap-6">
      <Subidor />

      {medios.length === 0 ? (
        <p className="rounded-md border border-dashed border-white/15 px-4 py-8 text-center text-sm text-parchment/50">
          Todavía no hay archivos.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {medios.map((medio) => (
            <FilaDeMedio key={medio.id} medio={medio} />
          ))}
        </ul>
      )}
    </div>
  );
}
