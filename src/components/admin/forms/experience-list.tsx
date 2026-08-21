'use client';

import Link from 'next/link';
import { Boton } from '../boton';
import { ListaOrdenable } from '../lista-ordenable';
import { useAccion } from '../usar-accion';
import {
  alternarPublicacionDeExperiencia,
  eliminarExperiencia,
  reordenarExperiencias,
} from '@/server/actions/experience';

/**
 * Lista de experiencias del panel: reordenar, publicar/despublicar y eliminar.
 * El reordenamiento envia el array COMPLETO de ids y el servidor lo reescribe
 * en una sola transaccion (docs/data-model.md §6).
 */

export type ExperienciaEnLista = {
  id: string;
  company: string;
  role: string;
  periodLabel: string;
  isPublished: boolean;
};

export function ExperienceList({ experiencias }: { experiencias: ExperienciaEnLista[] }) {
  const { pendiente, ejecutar } = useAccion();

  return (
    <ListaOrdenable
      vacio="Todavía no hay experiencias. Crea la primera."
      guardarOrden={(ids) => reordenarExperiencias({ ids })}
      elementos={experiencias.map((experiencia) => ({
        id: experiencia.id,
        titulo: `${experiencia.role} · ${experiencia.company}`,
        detalle: experiencia.periodLabel,
        despublicado: !experiencia.isPublished,
        acciones: (
          <div className="flex flex-wrap gap-1">
            <Link
              href={`/admin/experiencia/${experiencia.id}`}
              className="rounded-md border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10"
            >
              Editar
            </Link>

            <Boton
              variante="secundario"
              className="px-3 py-1.5 text-xs"
              cargando={pendiente}
              onClick={() =>
                ejecutar(() =>
                  alternarPublicacionDeExperiencia(
                    experiencia.id,
                    !experiencia.isPublished
                  )
                )
              }
            >
              {experiencia.isPublished ? 'Despublicar' : 'Publicar'}
            </Boton>

            <Boton
              variante="peligro"
              className="px-3 py-1.5 text-xs"
              cargando={pendiente}
              onClick={() => {
                const confirmado = window.confirm(
                  `¿Eliminar "${experiencia.role} · ${experiencia.company}"? Se borran también sus logros. Esta acción no se puede deshacer.`
                );
                if (!confirmado) return;
                void ejecutar(() => eliminarExperiencia(experiencia.id));
              }}
            >
              Eliminar
            </Boton>
          </div>
        ),
      }))}
    />
  );
}
