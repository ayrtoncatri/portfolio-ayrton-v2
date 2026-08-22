import bcrypt from 'bcryptjs';

/**
 * Hashing de contrasenas (ADR-001, riesgo R-7).
 *
 * `bcryptjs` es JavaScript puro: no arrastra binarios nativos, que es lo que
 * rompe los despliegues en Vercel. Coste 12, tal como fija el ADR.
 */
const COSTO_BCRYPT = 12;

export async function hashPassword(passwordEnClaro: string): Promise<string> {
  if (!passwordEnClaro) {
    throw new Error('No se puede hashear una contraseña vacía.');
  }
  return bcrypt.hash(passwordEnClaro, COSTO_BCRYPT);
}

/**
 * Comparacion en tiempo constante contra el hash almacenado.
 * Nunca revela si el fallo fue por email inexistente o clave incorrecta.
 */
export async function verifyPassword(
  passwordEnClaro: string,
  hash: string
): Promise<boolean> {
  if (!passwordEnClaro || !hash) return false;
  return bcrypt.compare(passwordEnClaro, hash);
}

/**
 * Hash de descarte con el mismo coste, para gastar el mismo tiempo cuando el
 * email no existe. Evita distinguir "usuario inexistente" de "clave incorrecta"
 * midiendo la latencia de la respuesta.
 */
const HASH_SENUELO = '$2b$12$C6UzMDM.H6dfI/f/IKcEe.7Hh1t0J4l0kZmqfHZ7RN9yEKM1L1Kna';

export async function gastarTiempoDeComparacion(passwordEnClaro: string): Promise<void> {
  await bcrypt.compare(passwordEnClaro || 'x', HASH_SENUELO);
}
