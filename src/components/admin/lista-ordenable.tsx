'use client';

import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useState, type DragEvent, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import type { ActionResult } from '@/lib/actions/result';
import { cn } from '@/lib/utils';
import { useAccion } from './usar-accion';

/**
 * Lista reordenable del panel (docs/data-model.md §6, punto 7).
 *
 * Dos formas de reordenar, y las dos llegan al MISMO endpoint, que recibe el
 * array completo de ids:
 *
 *  1. **Arrastrar y soltar** con la API nativa de HTML5. Sin librería: para una
 *     lista vertical de una decena de elementos, `draggable` + `dragover` +
 *     `drop` hace exactamente el trabajo y no añade 30 kB al bundle del panel.
 *  2. **Botones subir/bajar**, que son la ruta accesible de verdad. El drag &
 *     drop nativo NO es operable con teclado en ningún navegador, así que sin
 *     estos botones la funcionalidad quedaría fuera del alcance de quien no usa
 *     ratón. Aquí no son un plan B: son la implementación de referencia.
 *
 * Cada movimiento se anuncia en una región `aria-live`, porque para quien no ve
 * la lista el único indicio de que el botón hizo algo es que se lo digan.
 */

export type ElementoOrdenable = {
  id: string;
  titulo: string;
  detalle?: string;
  acciones?: ReactNode;
  despublicado?: boolean;
  /** Distintivos extra (por ejemplo "Destacado" o "Sin portada"). */
  distintivos?: ReactNode;
};

type Props = {
  elementos: ElementoOrdenable[];
  guardarOrden: (ids: string[]) => Promise<ActionResult<null>>;
  vacio?: string;
  vacioDescripcion?: string;
  vacioAccion?: ReactNode;
  /** Nombre de lo que se ordena, para los mensajes ("proyecto", "habilidad"). */
  nombreDeElemento?: string;
};

export function ListaOrdenable({
  elementos,
  guardarOrden,
  vacio,
  vacioDescripcion,
  vacioAccion,
  nombreDeElemento = 'elemento',
}: Props) {
  const { pendiente, ejecutar } = useAccion();
  const [orden, setOrden] = useState(elementos);
  const [ultimaListaDelServidor, setUltimaListaDelServidor] = useState(elementos);
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState('');

  // Si el servidor devuelve otra lista (alta, baja, refresco), manda el servidor.
  // Se ajusta DURANTE el render, que es el patrón que recomienda React para
  // "resetear estado cuando cambia una prop": un `useEffect` con `setState`
  // provocaría un render en cascada.
  if (elementos !== ultimaListaDelServidor) {
    setUltimaListaDelServidor(elementos);
    setOrden(elementos);
    setArrastrando(null);
  }

  const hayCambios = orden.some(
    (elemento, indice) => elemento.id !== elementos[indice]?.id
  );

  function mover(desde: number, hacia: number) {
    if (hacia < 0 || hacia >= orden.length || desde === hacia) return;

    const copia = [...orden];
    const [movido] = copia.splice(desde, 1);
    if (!movido) return;
    copia.splice(hacia, 0, movido);

    setOrden(copia);
    setAnuncio(
      `${movido.titulo} movido a la posición ${hacia + 1} de ${copia.length}. Los cambios de orden no se guardan hasta que pulses "Guardar orden".`
    );
  }

  function alSoltar(evento: DragEvent<HTMLLIElement>, indiceDestino: number) {
    evento.preventDefault();
    const idOrigen = arrastrando ?? evento.dataTransfer.getData('text/plain');
    setArrastrando(null);

    const indiceOrigen = orden.findIndex((elemento) => elemento.id === idOrigen);
    if (indiceOrigen < 0) return;

    mover(indiceOrigen, indiceDestino);
  }

  async function guardar() {
    const ok = await ejecutar(() => guardarOrden(orden.map((elemento) => elemento.id)));
    if (ok) setAnuncio('Orden guardado.');
  }

  if (orden.length === 0) {
    return (
      <EmptyState
        titulo={vacio ?? 'Todavía no hay elementos'}
        descripcion={vacioDescripcion}
        accion={vacioAccion}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Región viva: cada movimiento se anuncia sin robar el foco. */}
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      <ul className="flex flex-col gap-2">
        {orden.map((elemento, indice) => (
          <li
            key={elemento.id}
            draggable
            onDragStart={(evento) => {
              setArrastrando(elemento.id);
              evento.dataTransfer.effectAllowed = 'move';
              evento.dataTransfer.setData('text/plain', elemento.id);
            }}
            onDragEnd={() => setArrastrando(null)}
            onDragOver={(evento) => {
              evento.preventDefault();
              evento.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(evento) => alSoltar(evento, indice)}
            className={cn(
              'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-edge bg-surface px-3 py-2.5 transition-colors sm:flex-nowrap',
              arrastrando === elemento.id
                ? 'border-ice opacity-60'
                : 'hover:border-edge-strong'
            )}
          >
            <GripVertical
              aria-hidden="true"
              className="hidden size-4 shrink-0 cursor-grab text-faint active:cursor-grabbing sm:block"
            />

            <span className="w-5 shrink-0 text-right font-mono text-xs text-faint">
              {indice + 1}
            </span>

            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2">
                <span className="truncate font-sans text-sm text-parchment">
                  {elemento.titulo}
                </span>
                {elemento.despublicado ? (
                  <Badge variant="warning">Sin publicar</Badge>
                ) : null}
                {elemento.distintivos}
              </p>
              {elemento.detalle ? (
                <p className="truncate font-sans text-xs text-faint">
                  {elemento.detalle}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => mover(indice, indice - 1)}
                disabled={indice === 0}
                aria-label={`Subir ${elemento.titulo} a la posición ${indice}`}
              >
                <ChevronUp aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => mover(indice, indice + 1)}
                disabled={indice === orden.length - 1}
                aria-label={`Bajar ${elemento.titulo} a la posición ${indice + 2}`}
              >
                <ChevronDown aria-hidden="true" />
              </Button>
            </div>

            {elemento.acciones ? (
              <div className="flex shrink-0 flex-wrap gap-1">{elemento.acciones}</div>
            ) : null}
          </li>
        ))}
      </ul>

      <div
        className={cn(
          'flex flex-wrap items-center gap-3 rounded-md border px-3 py-2.5 transition-colors',
          hayCambios
            ? 'border-ember/40 bg-ember/[0.07]'
            : 'border-transparent bg-transparent'
        )}
      >
        <Button onClick={guardar} cargando={pendiente} disabled={!hayCambios} size="sm">
          Guardar orden
        </Button>
        <p className="font-sans text-xs text-faint">
          {hayCambios
            ? 'Hay cambios de orden sin guardar.'
            : `Arrastra o usa las flechas para cambiar el orden de cada ${nombreDeElemento}.`}
        </p>
      </div>
    </div>
  );
}
