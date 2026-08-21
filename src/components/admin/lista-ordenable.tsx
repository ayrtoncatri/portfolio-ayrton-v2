'use client';

import { useState, type ReactNode } from 'react';
import type { ActionResult } from '@/lib/actions/result';
import { Boton } from './boton';
import { useAccion } from './usar-accion';

/**
 * Control de orden de una lista (docs/data-model.md §6, punto 7).
 *
 * v1 entrega botones subir/bajar mas un boton de guardar: accesible por teclado
 * sin esfuerzo y trivial de testear en Playwright. El drag & drop queda como
 * mejora opcional SOBRE EL MISMO endpoint, que recibe el array completo de ids.
 */

export type ElementoOrdenable = {
  id: string;
  titulo: string;
  detalle?: string;
  acciones?: ReactNode;
  despublicado?: boolean;
};

type Props = {
  elementos: ElementoOrdenable[];
  guardarOrden: (ids: string[]) => Promise<ActionResult<null>>;
  vacio?: string;
};

export function ListaOrdenable({ elementos, guardarOrden, vacio }: Props) {
  const { pendiente, ejecutar } = useAccion();
  const [orden, setOrden] = useState(elementos);
  const [ultimaListaDelServidor, setUltimaListaDelServidor] = useState(elementos);

  // Si el servidor devuelve otra lista (alta, baja, refresco), manda el servidor.
  // Se ajusta DURANTE el render, que es el patron que recomienda React para
  // "resetear estado cuando cambia una prop": un `useEffect` con `setState`
  // provocaria un render en cascada.
  if (elementos !== ultimaListaDelServidor) {
    setUltimaListaDelServidor(elementos);
    setOrden(elementos);
  }

  const hayCambios = orden.some(
    (elemento, indice) => elemento.id !== elementos[indice]?.id
  );

  function mover(desde: number, hacia: number) {
    if (hacia < 0 || hacia >= orden.length) return;

    const copia = [...orden];
    const [movido] = copia.splice(desde, 1);
    if (!movido) return;
    copia.splice(hacia, 0, movido);
    setOrden(copia);
  }

  async function guardar() {
    await ejecutar(() => guardarOrden(orden.map((elemento) => elemento.id)));
  }

  if (orden.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-white/15 px-4 py-8 text-center text-sm text-parchment/50">
        {vacio ?? 'Todavía no hay elementos.'}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {orden.map((elemento, indice) => (
          <li
            key={elemento.id}
            className="flex flex-wrap items-center gap-3 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2"
          >
            <span className="w-6 text-xs text-parchment/40">{indice + 1}</span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-parchment">
                {elemento.titulo}
                {elemento.despublicado ? (
                  <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-200 uppercase">
                    Sin publicar
                  </span>
                ) : null}
              </p>
              {elemento.detalle ? (
                <p className="truncate text-xs text-parchment/50">{elemento.detalle}</p>
              ) : null}
            </div>

            <div className="flex items-center gap-1">
              <Boton
                variante="secundario"
                className="px-2 py-1"
                onClick={() => mover(indice, indice - 1)}
                disabled={indice === 0}
                aria-label={`Subir ${elemento.titulo}`}
              >
                ↑
              </Boton>
              <Boton
                variante="secundario"
                className="px-2 py-1"
                onClick={() => mover(indice, indice + 1)}
                disabled={indice === orden.length - 1}
                aria-label={`Bajar ${elemento.titulo}`}
              >
                ↓
              </Boton>
            </div>

            {elemento.acciones}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-3">
        <Boton onClick={guardar} cargando={pendiente} disabled={!hayCambios}>
          Guardar orden
        </Boton>
        {hayCambios ? (
          <p className="text-xs text-amber-200">Hay cambios de orden sin guardar.</p>
        ) : null}
      </div>
    </div>
  );
}
