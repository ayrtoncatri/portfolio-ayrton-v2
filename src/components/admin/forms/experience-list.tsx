'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import {
  alternarPublicacionDeExperiencia,
  eliminarExperiencia,
  reordenarExperiencias,
} from '@/server/actions/experience';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ListaOrdenable } from '../lista-ordenable';
import { useAccion } from '../usar-accion';

/**
 * Lista de experiencias del panel: reordenar, publicar/despublicar y eliminar.
 * El reordenamiento envia el array COMPLETO de ids y el servidor lo reescribe
 * en una sola transaccion (docs/data-model.md §6).
 *
 * Los tres controles de cada fila pasan por la primitiva `Button`, incluido el
 * enlace de edición (`asChild`): así comparten altura, radio, foco visible y
 * contraste con el resto del panel sin escribir una sola clase de color.
 */

export type ExperienciaEnLista = {
  id: string;
  company: string;
  role: string;
  periodLabel: string;
  isPublished: boolean;
  isCurrent: boolean;
  logros: number;
};

export function ExperienceList({ experiencias }: { experiencias: ExperienciaEnLista[] }) {
  const { pendiente, ejecutar } = useAccion();

  return (
    <ListaOrdenable
      nombreDeElemento="experiencia"
      vacio="Todavía no hay experiencias"
      vacioDescripcion="Aquí va tu trayectoria: empresa, cargo, fechas y logros de impacto. La primera que crees será la que abra la sección en el sitio."
      vacioAccion={
        <Button asChild>
          <Link href="/admin/experiencia/nueva">
            <Plus aria-hidden="true" />
            Nueva experiencia
          </Link>
        </Button>
      }
      guardarOrden={(ids) => reordenarExperiencias({ ids })}
      elementos={experiencias.map((experiencia) => ({
        id: experiencia.id,
        titulo: `${experiencia.role} · ${experiencia.company}`,
        detalle: `${experiencia.periodLabel} · ${
          experiencia.logros === 1 ? '1 logro' : `${experiencia.logros} logros`
        }`,
        despublicado: !experiencia.isPublished,
        distintivos: experiencia.isCurrent ? (
          <Badge variant="accent">Actual</Badge>
        ) : null,
        acciones: (
          <div className="flex flex-wrap gap-1">
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/experiencia/${experiencia.id}`}>Editar</Link>
            </Button>

            <Button
              variant="secondary"
              size="sm"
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
            </Button>

            <Button
              variant="destructive-outline"
              size="sm"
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
            </Button>
          </div>
        ),
      }))}
    />
  );
}
