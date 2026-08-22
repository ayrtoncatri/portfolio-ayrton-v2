'use client';

import { archivarMensaje, marcarMensajeComoLeido } from '@/server/actions/contact';
import { Boton } from '../boton';
import { useAccion } from '../usar-accion';

/** Bandeja de entrada de solo lectura del panel (ADR-001, supuesto S-6). */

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
      <p className="rounded-md border border-dashed border-white/15 px-4 py-8 text-center text-sm text-parchment/50">
        Todavía no hay mensajes.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {mensajes.map((mensaje) => (
        <li
          key={mensaje.id}
          className={`flex flex-col gap-2 rounded-md border p-4 ${
            mensaje.isRead ? 'border-white/10 bg-white/[0.02]' : 'border-ice/40 bg-ice/5'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium">
              {mensaje.name}{' '}
              <a href={`mailto:${mensaje.email}`} className="text-ice underline">
                {mensaje.email}
              </a>
            </p>
            <time className="text-xs text-parchment/50" dateTime={mensaje.createdAt}>
              {new Date(mensaje.createdAt).toLocaleString('es-CL')}
            </time>
          </div>

          {mensaje.subject ? (
            <p className="text-sm text-parchment/80">Asunto: {mensaje.subject}</p>
          ) : null}

          <p className="text-sm whitespace-pre-wrap text-parchment/90">
            {mensaje.message}
          </p>

          {mensaje.wasEmailSent === false ? (
            <p className="rounded border border-amber-400/40 bg-amber-500/10 px-2 py-1 text-xs text-amber-100">
              El correo de aviso no se pudo enviar: {mensaje.emailError ?? 'sin detalle'}.
              El mensaje sí quedó guardado.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Boton
              variante="secundario"
              className="px-3 py-1.5 text-xs"
              cargando={pendiente}
              onClick={() =>
                ejecutar(() => marcarMensajeComoLeido(mensaje.id, !mensaje.isRead))
              }
            >
              {mensaje.isRead ? 'Marcar como no leído' : 'Marcar como leído'}
            </Boton>

            <Boton
              variante="secundario"
              className="px-3 py-1.5 text-xs"
              cargando={pendiente}
              onClick={() => ejecutar(() => archivarMensaje(mensaje.id))}
            >
              Archivar
            </Boton>
          </div>
        </li>
      ))}
    </ul>
  );
}
