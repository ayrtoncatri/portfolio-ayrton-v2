'use client';

import { ExternalLink, Plus } from 'lucide-react';
import Link from 'next/link';
import {
  alternarPublicacionDeProyecto,
  eliminarProyecto,
  reordenarProyectos,
} from '@/server/actions/projects';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ListaOrdenable } from '../lista-ordenable';
import { useAccion } from '../usar-accion';

/**
 * Lista de proyectos del panel.
 *
 * Los distintivos no son decoración: "Sin portada" avisa de la única condición
 * que impide publicar (`projectSchema` lo exige, y la acción de publicar lo
 * vuelve a comprobar en el servidor), así que verlo de un vistazo evita
 * intentar publicar y chocarse con el error.
 */

export type ProyectoEnLista = {
  id: string;
  title: string;
  slug: string;
  year: number;
  isPublished: boolean;
  isFeatured: boolean;
  tienePortada: boolean;
};

export function ProjectList({ proyectos }: { proyectos: ProyectoEnLista[] }) {
  const { pendiente, ejecutar } = useAccion();

  return (
    <ListaOrdenable
      nombreDeElemento="proyecto"
      vacio="Todavía no hay proyectos"
      vacioDescripcion="Un proyecto necesita título, resumen, descripción y una portada para poder publicarse. Los marcados como destacados aparecen además en la portada del sitio."
      vacioAccion={
        <Button asChild>
          <Link href="/admin/proyectos/nuevo">
            <Plus aria-hidden="true" />
            Nuevo proyecto
          </Link>
        </Button>
      }
      guardarOrden={(ids) => reordenarProyectos({ ids })}
      elementos={proyectos.map((proyecto) => ({
        id: proyecto.id,
        titulo: proyecto.title,
        detalle: `${proyecto.year} · /proyectos/${proyecto.slug}`,
        despublicado: !proyecto.isPublished,
        distintivos: (
          <>
            {proyecto.isFeatured ? <Badge variant="accent">Destacado</Badge> : null}
            {proyecto.tienePortada ? null : <Badge variant="danger">Sin portada</Badge>}
          </>
        ),
        acciones: (
          <div className="flex flex-wrap gap-1">
            {proyecto.isPublished ? (
              <Button asChild variant="ghost" size="icon" className="size-8">
                <Link
                  href={`/proyectos/${proyecto.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Ver "${proyecto.title}" en el sitio (se abre en una pestaña nueva)`}
                >
                  <ExternalLink aria-hidden="true" />
                </Link>
              </Button>
            ) : null}

            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/proyectos/${proyecto.id}`}>Editar</Link>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              cargando={pendiente}
              onClick={() =>
                ejecutar(() =>
                  alternarPublicacionDeProyecto(proyecto.id, !proyecto.isPublished)
                )
              }
            >
              {proyecto.isPublished ? 'Despublicar' : 'Publicar'}
            </Button>

            <Button
              variant="destructive-outline"
              size="sm"
              cargando={pendiente}
              onClick={() => {
                const confirmado = window.confirm(
                  `¿Eliminar "${proyecto.title}"? Se borran también su galería y sus etiquetas. Esta acción no se puede deshacer.`
                );
                if (!confirmado) return;
                void ejecutar(() => eliminarProyecto(proyecto.id));
              }}
            >
              Eliminar
            </Button>
          </div>
        ),
      }))}
    />
  );
}
