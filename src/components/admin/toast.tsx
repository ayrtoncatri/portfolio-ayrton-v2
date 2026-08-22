'use client';

import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/toaster';

/**
 * Feedback del panel (brief §5: "guardado inmediato y feedback visual").
 *
 * El CONTRATO no ha cambiado —`<ToastProvider>` + `useToast().mostrar(tipo,
 * mensaje)`— pero por debajo ya no hay una implementación casera: ahora es
 * sonner, la librería que acompaña a shadcn/ui. Se gana la cola de mensajes, la
 * pausa al pasar el ratón, el botón de cerrar, el apilado y una región
 * `aria-live` bien construida.
 *
 * Sonner publica el mensaje en una región viva que ya existe en el documento,
 * así que un lector de pantalla lo anuncia sin robar el foco a quien está
 * escribiendo en el formulario.
 */

export type TipoDeToast = 'exito' | 'error';

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}

export function useToast(): { mostrar: (tipo: TipoDeToast, mensaje: string) => void } {
  return {
    mostrar: (tipo, mensaje) => {
      if (tipo === 'error') {
        // Un error necesita más tiempo en pantalla que una confirmación: hay
        // que leerlo y, muchas veces, actuar en consecuencia.
        toast.error(mensaje, { duration: 8000 });
        return;
      }
      toast.success(mensaje);
    },
  };
}
