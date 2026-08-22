'use client';

import type { FieldErrors } from 'react-hook-form';
import { useToast } from './toast';

/**
 * Aviso cuando la validación del CLIENTE bloquea un envío (QA-012).
 *
 * El problema que resuelve, y que costó un hallazgo de severidad mayor: React
 * Hook Form corta el envío antes de llamar a la Server Action y deja el mensaje
 * colgado del campo que falló. Si ese campo no tiene un hueco visible —un
 * `<input type="hidden">` que alimenta un selector de imagen, por ejemplo— el
 * mensaje no se pinta en ninguna parte y el botón parece estropeado: ni toast,
 * ni error, ni navegación.
 *
 * Este manejador se pasa como SEGUNDO argumento de `handleSubmit`, que es
 * justo el camino que Hook Form recorre cuando decide no enviar. Así ningún
 * formulario del panel puede volver a fallar en silencio, tenga o no hueco
 * visible el campo culpable (brief §6: "manejo de errores explícito, nunca
 * fallos silenciosos").
 */

/** Aplana los errores anidados (`ctas.0.label`, `achievements.2.text`, …). */
function recogerMensajes(errores: unknown, acumulado: string[] = []): string[] {
  if (!errores || typeof errores !== 'object') return acumulado;

  const nodo = errores as Record<string, unknown>;

  // Un nodo de error de Hook Form es `{ type, message, ref }`. Si trae
  // `message` con texto, es una hoja y no hay que seguir bajando.
  if (typeof nodo.message === 'string' && nodo.message.length > 0) {
    acumulado.push(nodo.message);
    return acumulado;
  }

  for (const valor of Object.values(nodo)) {
    if (valor && typeof valor === 'object') recogerMensajes(valor, acumulado);
  }

  return acumulado;
}

export function useAvisoDeErrores(): (errores: FieldErrors) => void {
  const { mostrar } = useToast();

  return (errores) => {
    const mensajes = recogerMensajes(errores);

    if (mensajes.length === 0) {
      mostrar('error', 'No se pudo guardar: revisa los campos marcados.');
      return;
    }

    if (mensajes.length === 1) {
      // Un solo problema: se dice cuál, literalmente. Es lo más útil.
      mostrar('error', mensajes[0] as string);
      return;
    }

    mostrar(
      'error',
      `No se pudo guardar: hay ${mensajes.length} campos con problemas. El primero: ${mensajes[0]}`
    );
  };
}
