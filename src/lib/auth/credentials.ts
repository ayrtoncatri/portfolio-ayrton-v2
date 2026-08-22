import { prisma } from '@/lib/db';
import { MENSAJES_AUTH } from '@/lib/schemas/admin-user';
import { gastarTiempoDeComparacion, verifyPassword } from './password';

/**
 * Verificacion de credenciales con bloqueo por fuerza bruta (ADR-001, R-7).
 *
 * Reglas:
 * - 5 intentos fallidos ⇒ bloqueo de 15 minutos (`lockedUntil`).
 * - Mensaje generico e identico para email inexistente y clave equivocada.
 * - Nunca se selecciona `passwordHash` fuera de esta funcion.
 */

const MAX_INTENTOS_FALLIDOS = 5;
const MINUTOS_DE_BLOQUEO = 15;

export type UsuarioAutenticado = {
  id: string;
  email: string;
  name: string;
  role: 'OWNER' | 'EDITOR';
};

export type ResultadoLogin =
  { ok: true; usuario: UsuarioAutenticado } | { ok: false; error: string };

export async function verificarCredenciales(
  email: string,
  password: string
): Promise<ResultadoLogin> {
  const emailNormalizado = email.trim().toLowerCase();

  const usuario = await prisma.adminUser.findUnique({
    where: { email: emailNormalizado },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      passwordHash: true,
      failedLoginCount: true,
      lockedUntil: true,
    },
  });

  if (!usuario) {
    // Se gasta el mismo tiempo que una comparacion real para no filtrar
    // por latencia si el correo existe o no.
    await gastarTiempoDeComparacion(password);
    return { ok: false, error: MENSAJES_AUTH.credencialesInvalidas };
  }

  if (usuario.lockedUntil && usuario.lockedUntil > new Date()) {
    return { ok: false, error: MENSAJES_AUTH.cuentaBloqueada };
  }

  if (!usuario.isActive) {
    return { ok: false, error: MENSAJES_AUTH.cuentaInactiva };
  }

  const passwordCorrecta = await verifyPassword(password, usuario.passwordHash);

  if (!passwordCorrecta) {
    const intentos = usuario.failedLoginCount + 1;
    const debeBloquear = intentos >= MAX_INTENTOS_FALLIDOS;

    await prisma.adminUser.update({
      where: { id: usuario.id },
      data: {
        failedLoginCount: debeBloquear ? 0 : intentos,
        lockedUntil: debeBloquear
          ? new Date(Date.now() + MINUTOS_DE_BLOQUEO * 60_000)
          : null,
      },
    });

    return {
      ok: false,
      error: debeBloquear
        ? MENSAJES_AUTH.cuentaBloqueada
        : MENSAJES_AUTH.credencialesInvalidas,
    };
  }

  await prisma.adminUser.update({
    where: { id: usuario.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  return {
    ok: true,
    usuario: {
      id: usuario.id,
      email: usuario.email,
      name: usuario.name,
      role: usuario.role,
    },
  };
}
