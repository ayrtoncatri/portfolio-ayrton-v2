'use server';

import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import { requireAdmin, signIn, signOut, verificarCredenciales } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { prisma } from '@/lib/db';
import {
  cambioPasswordSchema,
  loginSchema,
  MENSAJES_AUTH,
  type CambioPasswordInput,
  type LoginInput,
} from '@/lib/schemas/admin-user';

/**
 * Acciones de sesion del panel.
 *
 * El login se hace en dos pasos a proposito:
 *   1. `verificarCredenciales` produce el mensaje CONCRETO (bloqueo por
 *      intentos, cuenta desactivada) que `authorize` no puede devolver, porque
 *      su contrato solo admite usuario o `null`.
 *   2. `signIn` emite la cookie de sesion.
 * Si el paso 1 falla, el paso 2 ni se intenta.
 */

/** Solo se aceptan destinos internos: nunca un `redirectTo` a otro dominio. */
function destinoSeguro(destino: string | undefined): string {
  if (!destino) return '/admin';
  if (!destino.startsWith('/') || destino.startsWith('//')) return '/admin';
  return destino;
}

export async function iniciarSesion(
  entrada: LoginInput,
  redirectTo?: string
): Promise<ActionResult<{ destino: string }>> {
  return ejecutarAccion('iniciarSesion', async () => {
    const validacion = validar(loginSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const verificacion = await verificarCredenciales(datos.email, datos.password);
    if (!verificacion.ok) {
      return fallo<{ destino: string }>(verificacion.error);
    }

    try {
      await signIn('credentials', {
        email: datos.email,
        password: datos.password,
        redirect: false,
      });
    } catch (error) {
      // `signIn` no deberia fallar aqui: las credenciales ya se verificaron.
      // Si falla es un problema de configuracion (AUTH_SECRET ausente, etc.)
      // y hay que verlo en los logs, no tragarselo.
      console.error('[iniciarSesion] signIn fallo tras verificar credenciales:', error);
      return fallo<{ destino: string }>(MENSAJES_AUTH.errorInesperado);
    }

    return exito({ destino: destinoSeguro(redirectTo) }, 'Sesión iniciada.');
  });
}

export async function cerrarSesion(): Promise<ActionResult<null>> {
  return ejecutarAccion('cerrarSesion', async () => {
    await signOut({ redirect: false });
    return exito(null, 'Sesión cerrada.');
  });
}

export async function cambiarPassword(
  entrada: CambioPasswordInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('cambiarPassword', async () => {
    const sesion = await requireAdmin();

    const validacion = validar(cambioPasswordSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const usuario = await prisma.adminUser.findUnique({
      where: { id: sesion.id },
      select: { id: true, passwordHash: true },
    });

    if (!usuario) {
      return fallo<null>('Tu cuenta ya no existe. Vuelve a iniciar sesión.');
    }

    const actualEsCorrecta = await verifyPassword(
      datos.passwordActual,
      usuario.passwordHash
    );

    if (!actualEsCorrecta) {
      return fallo<null>('La contraseña actual no es correcta.', {
        passwordActual: ['La contraseña actual no es correcta.'],
      });
    }

    await prisma.adminUser.update({
      where: { id: usuario.id },
      data: { passwordHash: await hashPassword(datos.passwordNueva) },
    });

    return exito(null, 'Contraseña actualizada.');
  });
}
