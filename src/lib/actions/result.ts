import { ZodError } from 'zod';
import { Prisma } from '@/generated/prisma/client';
import { ErrorNoAutorizado } from '@/lib/auth';
import { ErrorDeConfiguracionDeStorage } from '@/lib/storage';

/**
 * Contrato de retorno de TODA Server Action (ADR-001 §10.1).
 *
 * Nunca se lanza una excepcion hacia el cliente: la accion devuelve siempre un
 * objeto serializable que el formulario traduce a un toast. Los errores reales
 * (los que el dueno no puede arreglar) se registran en el log del servidor con
 * su stack, y al usuario le llega un mensaje en espanol que dice que hacer.
 */

export type ErroresPorCampo = Record<string, string[]>;

export type ActionResult<T = null> =
  | { ok: true; mensaje: string; data: T }
  | { ok: false; error: string; errores?: ErroresPorCampo };

export const MENSAJE_ERROR_GENERICO =
  'No se pudo guardar el cambio. Intenta nuevamente en unos segundos.';

export function exito<T>(data: T, mensaje = 'Cambios guardados.'): ActionResult<T> {
  return { ok: true, mensaje, data };
}

export function fallo<T = null>(
  error: string,
  errores?: ErroresPorCampo
): ActionResult<T> {
  return errores ? { ok: false, error, errores } : { ok: false, error };
}

/** Aplana un `ZodError` al mapa `campo -> mensajes` que consume React Hook Form. */
export function erroresDeZod(error: ZodError): ErroresPorCampo {
  const salida: ErroresPorCampo = {};

  for (const issue of error.issues) {
    const clave = issue.path.length > 0 ? issue.path.join('.') : '_form';
    const acumulado = salida[clave];
    if (acumulado) {
      acumulado.push(issue.message);
    } else {
      salida[clave] = [issue.message];
    }
  }

  return salida;
}

function primerMensaje(errores: ErroresPorCampo): string {
  for (const mensajes of Object.values(errores)) {
    const primero = mensajes[0];
    if (primero) return primero;
  }
  return 'Revisa los datos del formulario.';
}

/** Traduce los codigos de error de Prisma a algo que el dueno pueda accionar. */
function mensajeDePrisma(error: Prisma.PrismaClientKnownRequestError): string {
  switch (error.code) {
    case 'P2002': {
      const campos = Array.isArray(error.meta?.target)
        ? (error.meta.target as string[]).join(', ')
        : null;
      return campos
        ? `Ya existe un registro con ese valor en: ${campos}.`
        : 'Ya existe un registro con ese valor.';
    }
    case 'P2003':
      return 'No se puede completar: el registro está referenciado por otro contenido.';
    case 'P2025':
      return 'El registro que intentas modificar ya no existe. Recarga la página.';
    default:
      return MENSAJE_ERROR_GENERICO;
  }
}

/**
 * Envoltura obligatoria del cuerpo de cada Server Action.
 *
 * Convierte cualquier excepcion en un `ActionResult` explicito. Nunca hay un
 * `catch` vacio: todo lo que no sea un error de dominio conocido se registra en
 * `console.error` con su contexto antes de devolver el mensaje generico.
 */
export async function ejecutarAccion<T>(
  contexto: string,
  cuerpo: () => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    return await cuerpo();
  } catch (error) {
    if (error instanceof ErrorNoAutorizado) {
      return fallo<T>(error.message);
    }

    if (error instanceof ZodError) {
      const errores = erroresDeZod(error);
      return fallo<T>(primerMensaje(errores), errores);
    }

    if (error instanceof ErrorDeConfiguracionDeStorage) {
      console.error(`[${contexto}] configuracion de storage invalida:`, error);
      return fallo<T>(
        'El almacenamiento de archivos no está configurado correctamente. Revisa las variables STORAGE_* del servidor.'
      );
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      console.error(`[${contexto}] error de Prisma ${error.code}:`, error);
      return fallo<T>(mensajeDePrisma(error));
    }

    console.error(`[${contexto}] error no controlado:`, error);
    return fallo<T>(MENSAJE_ERROR_GENERICO);
  }
}

/**
 * `schema.parse` con el mismo contrato de error del resto de acciones.
 * Se usa cuando conviene devolver los errores por campo sin lanzar.
 */
export function validar<TSalida>(
  schema: {
    safeParse: (
      valor: unknown
    ) => { success: true; data: TSalida } | { success: false; error: ZodError };
  },
  valor: unknown
): { ok: true; datos: TSalida } | { ok: false; resultado: ActionResult<never> } {
  const parseado = schema.safeParse(valor);

  if (parseado.success) {
    return { ok: true, datos: parseado.data };
  }

  const errores = erroresDeZod(parseado.error);
  return { ok: false, resultado: fallo<never>(primerMensaje(errores), errores) };
}
