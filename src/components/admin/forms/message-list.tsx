'use client';

import { Mail } from 'lucide-react';
import { archivarMensaje, marcarMensajeComoLeido } from '@/server/actions/contact';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import { useAccion } from '../usar-accion';

/**
 * Bandeja de entrada de solo lectura del panel (ADR-001, supuesto S-6).
 *
 * QA-017: la fecha y el asunto usaban `parchment/50` y `parchment/80`, que
 * componen 4,27:1 y no llegan al 4,5:1 de AA. Ahora salen de los tokens
 * (`faint` = 5,70:1 sobre `surface`, `muted` = 7,97:1), que además es la regla
 * que el propio `globals.css` declara: ningún componente compone colores a mano.
 *
 * El estado de "no leído" no se confía solo al color del borde: lleva su
 * distintivo con texto (WCAG 1.4.1).
 */

export type MensajeEnPanel = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  sourcePath: string | null;
  isRead: boolean;
  wasEmailSent: boolean | null;
  emailError: string | null;
  createdAt: string;
};

export function MessageList({ mensajes }: { mensajes: MensajeEnPanel[] }) {
  const { pendiente, ejecutar } = useAccion();

  if (mensajes.length === 0) {
    return (
      <EmptyState
        icono={Mail}
        titulo="Todavía no hay mensajes"
        descripcion="Aquí aparecen los mensajes que envía el formulario de /contacto. También llegan por correo, si Resend está configurado."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {mensajes.map((mensaje) => (
        <li
          key={mensaje.id}
          className={cn(
            'flex flex-col gap-2 rounded-md border p-4',
            mensaje.isRead ? 'border-edge bg-surface' : 'border-ice/40 bg-ice/[0.06]'
          )}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="flex flex-wrap items-center gap-2 font-sans text-sm font-medium text-parchment">
              {mensaje.name}
              <a
                href={`mailto:${mensaje.email}`}
                className="rounded-sm text-ice-bright underline decoration-ice/40 underline-offset-4 hover:decoration-ice-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
              >
                {mensaje.email}
              </a>
              {mensaje.isRead ? null : <Badge variant="accent">Sin leer</Badge>}
            </p>
            <time className="font-sans text-xs text-faint" dateTime={mensaje.createdAt}>
              {new Date(mensaje.createdAt).toLocaleString('es-CL')}
            </time>
          </div>

          {mensaje.subject ? (
            <p className="text-sm text-muted">Asunto: {mensaje.subject}</p>
          ) : null}

          <p className="text-sm leading-relaxed whitespace-pre-wrap text-parchment-dim">
            {mensaje.message}
          </p>

          {mensaje.wasEmailSent === false ? (
            <Alert variant="warning" title="El correo de aviso no se pudo enviar">
              {mensaje.emailError ?? 'Sin detalle del proveedor.'} El mensaje sí quedó
              guardado aquí.
            </Alert>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              cargando={pendiente}
              onClick={() =>
                ejecutar(() => marcarMensajeComoLeido(mensaje.id, !mensaje.isRead))
              }
            >
              {mensaje.isRead ? 'Marcar como no leído' : 'Marcar como leído'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              cargando={pendiente}
              onClick={() => ejecutar(() => archivarMensaje(mensaje.id))}
            >
              Archivar
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
