'use client';

import { ChevronDown, ChevronUp, GripVertical, ImagePlus, Images } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState, type DragEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { subirMedio } from '@/server/actions/media';
import { CampoCheckbox, CampoTexto } from './campos';
import { useAccion } from './usar-accion';

/**
 * Galería de un proyecto (brief §5: "Proyectos … imágenes y contenido de la
 * página de detalle").
 *
 * El formulario de proyecto ya cargaba la galería en su estado y la Server
 * Action ya la escribía en una transacción; lo que faltaba era exactamente
 * esto: la interfaz para AGREGAR, QUITAR y REORDENAR, con `alt` y pie de foto
 * por imagen.
 *
 * Tres decisiones que conviene explicar:
 *
 *  1. **No guarda nada por su cuenta.** Es un control controlado: informa al
 *     formulario padre y se guarda todo junto al pulsar "Guardar cambios". La
 *     única excepción es la SUBIDA de un archivo nuevo, que sí crea el
 *     `MediaAsset` en el acto —un binario no puede viajar dentro del estado del
 *     formulario— y por eso se avisa con un texto explícito.
 *  2. **Quitar no borra el archivo**, solo lo desasocia del proyecto. El
 *     borrado real vive en `/admin/medios`, donde antes se dice en cuántos
 *     sitios se usa.
 *  3. **Reordenar tiene dos vías**: arrastrar y soltar, y botones de subir y
 *     bajar. El arrastre nativo no es operable con teclado en ningún navegador,
 *     así que los botones no son un plan B: son la implementación accesible de
 *     referencia, y cada movimiento se anuncia en una región `aria-live`.
 *
 * `ProjectImage` tiene `@@unique([projectId, mediaId])`, así que una misma
 * imagen no puede repetirse en la galería. Se impide en la interfaz para que el
 * usuario no se choque con un error de base de datos.
 */

export type ImagenDeGaleria = {
  mediaId: string;
  url: string;
  /** `alt` del `MediaAsset`. Es el que se usa cuando no hay texto propio. */
  mediaAlt: string | null;
  /** Texto alternativo específico para este proyecto. Vacío = usa `mediaAlt`. */
  altOverride: string;
  caption: string;
  isVisible: boolean;
};

export type MedioDeBiblioteca = {
  id: string;
  url: string;
  alt: string | null;
};

type Props = {
  valor: ImagenDeGaleria[];
  onCambio: (galeria: ImagenDeGaleria[]) => void;
  /** Imágenes ya subidas, para reutilizarlas sin volver a cargarlas. */
  biblioteca: MedioDeBiblioteca[];
  /** Tope del esquema Zod (`projectSchema.images.max(12)`). */
  max?: number;
};

const ACEPTADOS = ALLOWED_IMAGE_MIME_TYPES.join(',');

export function GaleriaDeProyecto({ valor, onCambio, biblioteca, max = 12 }: Props) {
  const [anuncio, setAnuncio] = useState('');
  const [arrastrando, setArrastrando] = useState<string | null>(null);

  const lleno = valor.length >= max;
  const yaUsados = new Set(valor.map((imagen) => imagen.mediaId));

  function actualizar(indice: number, cambios: Partial<ImagenDeGaleria>) {
    onCambio(
      valor.map((imagen, i) => (i === indice ? { ...imagen, ...cambios } : imagen))
    );
  }

  function agregar(imagen: ImagenDeGaleria) {
    if (yaUsados.has(imagen.mediaId) || lleno) return;
    onCambio([...valor, imagen]);
    setAnuncio(`Imagen agregada en la posición ${valor.length + 1}.`);
  }

  function quitar(indice: number) {
    const fuera = valor[indice];
    onCambio(valor.filter((_, i) => i !== indice));
    setAnuncio(
      `${fuera?.altOverride || fuera?.mediaAlt || 'La imagen'} se quitó de la galería. El archivo sigue en Medios.`
    );
  }

  function mover(desde: number, hacia: number) {
    if (hacia < 0 || hacia >= valor.length || desde === hacia) return;

    const copia = [...valor];
    const [movida] = copia.splice(desde, 1);
    if (!movida) return;
    copia.splice(hacia, 0, movida);

    onCambio(copia);
    setAnuncio(
      `Imagen movida a la posición ${hacia + 1} de ${copia.length}. El orden se guarda junto con el proyecto.`
    );
  }

  function alSoltar(evento: DragEvent<HTMLLIElement>, indiceDestino: number) {
    evento.preventDefault();
    const idOrigen = arrastrando ?? evento.dataTransfer.getData('text/plain');
    setArrastrando(null);

    const indiceOrigen = valor.findIndex((imagen) => imagen.mediaId === idOrigen);
    if (indiceOrigen < 0) return;

    mover(indiceOrigen, indiceDestino);
  }

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      {valor.length === 0 ? (
        <EmptyState
          icono={Images}
          titulo="La galería está vacía"
          descripcion="Las imágenes de la galería se muestran en la página de detalle del proyecto, debajo del texto. La portada se elige aparte, más arriba."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {valor.map((imagen, indice) => (
            <li
              key={imagen.mediaId}
              draggable
              onDragStart={(evento) => {
                setArrastrando(imagen.mediaId);
                evento.dataTransfer.effectAllowed = 'move';
                evento.dataTransfer.setData('text/plain', imagen.mediaId);
              }}
              onDragEnd={() => setArrastrando(null)}
              onDragOver={(evento) => {
                evento.preventDefault();
                evento.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(evento) => alSoltar(evento, indice)}
              className={cn(
                'flex flex-col gap-3 rounded-md border bg-surface p-3 transition-colors sm:flex-row',
                arrastrando === imagen.mediaId
                  ? 'border-ice opacity-60'
                  : 'border-edge hover:border-edge-strong'
              )}
            >
              <div className="flex shrink-0 items-start gap-2">
                <GripVertical
                  aria-hidden="true"
                  className="mt-1 hidden size-4 cursor-grab text-faint active:cursor-grabbing sm:block"
                />

                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-sm border border-edge bg-raised">
                  <Image
                    src={imagen.url}
                    alt={
                      imagen.altOverride ||
                      imagen.mediaAlt ||
                      `Imagen ${indice + 1} de la galería`
                    }
                    fill
                    sizes="128px"
                    className="object-contain"
                  />
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    Posición {indice + 1} de {valor.length}
                  </Badge>
                  {imagen.isVisible ? null : <Badge variant="warning">Oculta</Badge>}
                </div>

                <CampoTexto
                  id={`galeria-alt-${imagen.mediaId}`}
                  etiqueta="Texto alternativo"
                  ayuda={
                    imagen.mediaAlt
                      ? `Si lo dejas vacío se usa el del archivo: “${imagen.mediaAlt}”.`
                      : 'El archivo no tiene texto alternativo propio: descríbelo aquí.'
                  }
                  maxLength={160}
                  value={imagen.altOverride}
                  onChange={(evento) =>
                    actualizar(indice, { altOverride: evento.target.value })
                  }
                />

                <CampoTexto
                  id={`galeria-caption-${imagen.mediaId}`}
                  etiqueta="Pie de foto (opcional)"
                  ayuda="Se muestra bajo la imagen en la página del proyecto."
                  maxLength={300}
                  value={imagen.caption}
                  onChange={(evento) =>
                    actualizar(indice, { caption: evento.target.value })
                  }
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CampoCheckbox
                    id={`galeria-visible-${imagen.mediaId}`}
                    etiqueta="Visible en el sitio"
                    checked={imagen.isVisible}
                    onChange={(evento) =>
                      actualizar(indice, { isVisible: evento.target.checked })
                    }
                  />

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => mover(indice, indice - 1)}
                      disabled={indice === 0}
                      aria-label={`Subir la imagen ${indice + 1} a la posición ${indice}`}
                    >
                      <ChevronUp aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => mover(indice, indice + 1)}
                      disabled={indice === valor.length - 1}
                      aria-label={`Bajar la imagen ${indice + 1} a la posición ${indice + 2}`}
                    >
                      <ChevronDown aria-hidden="true" />
                    </Button>
                    <Button
                      variant="destructive-outline"
                      size="sm"
                      onClick={() => quitar(indice)}
                      aria-label={`Quitar la imagen ${indice + 1} de la galería`}
                    >
                      Quitar
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <SubirALaGaleria alAgregar={agregar} deshabilitado={lleno} />

        <ElegirDeLaBiblioteca
          biblioteca={biblioteca}
          yaUsados={yaUsados}
          alAgregar={agregar}
          deshabilitado={lleno || biblioteca.length === 0}
        />

        <p className="font-sans text-xs text-faint">
          {lleno
            ? `Llegaste al máximo de ${max} imágenes.`
            : `${valor.length} de ${max} imágenes. Quitar una no borra el archivo.`}
        </p>
      </div>
    </div>
  );
}

/**
 * Alta por subida de archivo.
 *
 * Sube en el acto —un `File` no cabe en el estado del formulario— y por eso el
 * `alt` es obligatorio aquí: es el único momento en que se puede exigir antes
 * de que el archivo exista en la biblioteca.
 */
function SubirALaGaleria({
  alAgregar,
  deshabilitado,
}: {
  alAgregar: (imagen: ImagenDeGaleria) => void;
  deshabilitado: boolean;
}) {
  const { pendiente, ejecutar } = useAccion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [seleccion, setSeleccion] = useState<{ archivo: File; previa: string } | null>(
    null
  );
  const [alt, setAlt] = useState('');
  const [error, setError] = useState<string | null>(null);

  function limpiar() {
    if (seleccion) URL.revokeObjectURL(seleccion.previa);
    setSeleccion(null);
    setAlt('');
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  function elegir(nuevo: File | null) {
    setError(null);
    if (seleccion) URL.revokeObjectURL(seleccion.previa);

    if (!nuevo) {
      setSeleccion(null);
      return;
    }

    // Validación temprana solo para dar feedback: el servidor revalida todo.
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
  }

  async function subir() {
    if (!seleccion) {
      setError('Elige un archivo antes de subirlo.');
      return;
    }

    if (alt.trim().length === 0) {
      setError('Describe la imagen: el texto alternativo es obligatorio.');
      return;
    }

    const formData = new FormData();
    formData.set('file', seleccion.archivo);
    formData.set('kind', 'IMAGE');
    formData.set('folder', 'projects');
    formData.set('alt', alt.trim());

    await ejecutar(() => subirMedio(formData), {
      refrescar: false,
      alExito: (medio) => {
        if (!medio) return;
        alAgregar({
          mediaId: medio.id,
          url: medio.url,
          mediaAlt: medio.alt,
          altOverride: '',
          caption: '',
          isVisible: true,
        });
        limpiar();
        setAbierto(false);
      },
    });
  }

  if (!abierto) {
    return (
      <Button
        variant="secondary"
        disabled={deshabilitado}
        onClick={() => setAbierto(true)}
      >
        <ImagePlus aria-hidden="true" />
        Subir imagen
      </Button>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-md border border-edge bg-surface p-4">
      <p className="font-sans text-sm font-semibold text-parchment">
        Subir una imagen a la galería
      </p>

      {seleccion ? (
        <div className="relative h-40 w-full overflow-hidden rounded-sm border border-edge bg-raised">
          {/* `unoptimized`: es un blob del navegador, no una URL servible. */}
          <Image
            src={seleccion.previa}
            alt="Vista previa de la imagen seleccionada"
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-contain"
            unoptimized
          />
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept={ACEPTADOS}
        aria-label="Elegir archivo para la galería del proyecto"
        onChange={(evento) => elegir(evento.target.files?.[0] ?? null)}
        className="w-full rounded-md border border-edge-strong bg-raised px-3 py-1.5 text-xs text-parchment file:mr-3 file:cursor-pointer file:rounded-sm file:border-0 file:bg-edge file:px-3 file:py-1 file:font-sans file:text-xs file:font-medium file:text-parchment"
      />

      <CampoTexto
        id="galeria-nueva-alt"
        etiqueta="Texto alternativo"
        ayuda="Describe la imagen para quien usa lector de pantalla. Obligatorio."
        required
        maxLength={160}
        value={alt}
        onChange={(evento) => setAlt(evento.target.value)}
      />

      {error ? (
        <p role="alert" className="text-xs font-medium text-rust">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button onClick={subir} cargando={pendiente} disabled={!seleccion}>
          Subir y agregar
        </Button>
        <Button
          variant="outline"
          disabled={pendiente}
          onClick={() => {
            limpiar();
            setAbierto(false);
          }}
        >
          Cancelar
        </Button>
      </div>

      <p className="text-xs leading-relaxed text-faint">
        El archivo se sube al confirmar y queda disponible en Medios aunque después no
        guardes el proyecto.
      </p>
    </div>
  );
}

/** Alta reutilizando una imagen que ya está en la biblioteca de medios. */
function ElegirDeLaBiblioteca({
  biblioteca,
  yaUsados,
  alAgregar,
  deshabilitado,
}: {
  biblioteca: MedioDeBiblioteca[];
  yaUsados: Set<string>;
  alAgregar: (imagen: ImagenDeGaleria) => void;
  deshabilitado: boolean;
}) {
  const [abierto, setAbierto] = useState(false);

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="secondary" disabled={deshabilitado}>
          <Images aria-hidden="true" />
          Elegir de la biblioteca
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Imágenes ya subidas</DialogTitle>
          <DialogDescription>
            Se agregan al final de la galería. Las que ya están en este proyecto aparecen
            deshabilitadas.
          </DialogDescription>
        </DialogHeader>

        <ul className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
          {biblioteca.map((medio) => {
            const usada = yaUsados.has(medio.id);

            return (
              <li key={medio.id}>
                <button
                  type="button"
                  disabled={usada}
                  onClick={() => {
                    alAgregar({
                      mediaId: medio.id,
                      url: medio.url,
                      mediaAlt: medio.alt,
                      altOverride: '',
                      caption: '',
                      isVisible: true,
                    });
                    setAbierto(false);
                  }}
                  className="flex w-full flex-col gap-2 rounded-md border border-edge bg-surface p-2 text-left transition-colors hover:border-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-edge"
                >
                  <span className="relative block h-24 w-full overflow-hidden rounded-sm bg-raised">
                    <Image
                      src={medio.url}
                      alt=""
                      fill
                      sizes="200px"
                      className="object-contain"
                    />
                  </span>
                  <span className="line-clamp-2 font-sans text-xs text-muted">
                    {medio.alt ?? 'Archivo sin texto alternativo'}
                  </span>
                  {usada ? (
                    <span className="font-sans text-xs text-ember">
                      Ya está en la galería
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
