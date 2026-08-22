'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ActionResult } from '@/lib/actions/result';
import { useToast } from './toast';

/**
 * Puente entre un formulario del panel y una Server Action.
 *
 * Se encarga siempre de lo mismo, para que ningun formulario lo repita:
 *  - marca el estado de envio (`pendiente`),
 *  - muestra el toast de exito o de error,
 *  - vuelca los errores por campo que devolvio el servidor dentro del
 *    formulario, para que aparezcan junto al input correcto,
 *  - refresca los Server Components para que la lista de al lado se actualice.
 */

export type AsignadorDeError = (campo: string, mensaje: string) => void;

export type OpcionesDeEjecucion<T> = {
  /** Normalmente `(campo, mensaje) => setError(campo as Path<Form>, { message: mensaje })`. */
  asignarError?: AsignadorDeError;
  alExito?: (data: T) => void;
  /** `false` para evitar el refresco (por ejemplo si se va a navegar). */
  refrescar?: boolean;
};

export function useAccion() {
  const { mostrar } = useToast();
  const router = useRouter();
  const [pendiente, setPendiente] = useState(false);

  async function ejecutar<T>(
    accion: () => Promise<ActionResult<T>>,
    opciones: OpcionesDeEjecucion<T> = {}
  ): Promise<boolean> {
    setPendiente(true);

    try {
      const resultado = await accion();

      if (!resultado.ok) {
        if (resultado.errores && opciones.asignarError) {
          for (const [campo, mensajes] of Object.entries(resultado.errores)) {
            const primero = mensajes[0];
            if (primero && campo !== '_form') {
              opciones.asignarError(campo, primero);
            }
          }
        }

        mostrar('error', resultado.error);
        return false;
      }

      mostrar('exito', resultado.mensaje);
      opciones.alExito?.(resultado.data);

      if (opciones.refrescar !== false) {
        router.refresh();
      }

      return true;
    } catch (error) {
      // Una Server Action solo llega aqui si se cayo la red o el servidor.
      // Nunca se traga: se registra y se avisa.
      console.error('[panel] la acción no pudo completarse:', error);
      mostrar(
        'error',
        'No se pudo contactar al servidor. Revisa tu conexión e intenta otra vez.'
      );
      return false;
    } finally {
      setPendiente(false);
    }
  }

  return { pendiente, ejecutar };
}
