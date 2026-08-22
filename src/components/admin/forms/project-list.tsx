'use client';

import Link from 'next/link';
import {
  alternarPublicacionDeProyecto,
  eliminarProyecto,
  reordenarProyectos,
} from '@/server/actions/projects';
import { Boton } from '../boton';
import { ListaOrdenable } from '../lista-ordenable';
import { useAccion } from '../usar-accion';

export type ProyectoEnLista = {
  id: string;
  title: string;
  slug: string;
  year: number;
  isPublished: boolean;
  tienePortada: boolean;
};

export function ProjectList({ proyectos }: { proyectos: ProyectoEnLista[] }) {
  const { pendiente, ejecutar } = useAccion();

  return (
    <ListaOrdenable
      vacio="Todavía no hay proyectos. Crea el primero."
      guardarOrden={(ids) => reordenarProyectos({ ids })}
      elementos={proyectos.map((proyecto) => ({
        id: proyecto.id,
        titulo: proyecto.title,
        detalle: `${proyecto.year} · /${proyecto.slug}${
          proyecto.tienePortada ? '' : ' · sin portada'
        }`,
        despublicado: !proyecto.isPublished,
        acciones: (
          <div className="flex flex-wrap gap-1">
            <Link
              href={`/admin/proyectos/${proyecto.id}`}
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
                  alternarPublicacionDeProyecto(proyecto.id, !proyecto.isPublished)
                )
              }
            >
              {proyecto.isPublished ? 'Despublicar' : 'Publicar'}
            </Boton>

            <Boton
              variante="peligro"
              className="px-3 py-1.5 text-xs"
              cargando={pendiente}
              onClick={() => {
                const confirmado = window.confirm(
                  `¿Eliminar "${proyecto.title}"? Esta acción no se puede deshacer.`
                );
                if (!confirmado) return;
                void ejecutar(() => eliminarProyecto(proyecto.id));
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
