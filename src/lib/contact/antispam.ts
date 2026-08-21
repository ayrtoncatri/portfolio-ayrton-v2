import { createHash } from 'node:crypto';
import { prisma } from '@/lib/db';

/**
 * Proteccion antispam del formulario publico de contacto.
 *
 * Tres capas, ninguna de las cuales molesta a una persona real:
 *  1. Honeypot: un campo oculto que solo rellenan los bots.
 *  2. Tiempo minimo de llenado: un envio en menos de 3 segundos no es humano.
 *  3. Limite por IP: N mensajes por ventana de tiempo, contados en la base.
 *
 * La IP NUNCA se guarda en claro: se almacena su hash con sal
 * (docs/data-model.md §3.9). Sirve para limitar, no para identificar.
 */

const SEGUNDOS_MINIMOS_DE_LLENADO = 3;

export function hashDeIp(ip: string | null): string | null {
  if (!ip) return null;

  const sal = process.env.CONTACT_IP_SALT;
  if (!sal) {
    // Fallo explicito y visible: sin sal, hashear la IP no protege nada.
    console.error(
      '[contacto] falta CONTACT_IP_SALT: no se registrara la IP y el limite por IP queda inactivo.'
    );
    return null;
  }

  return createHash('sha256').update(`${sal}:${ip}`).digest('hex');
}

/** Extrae la IP del cliente de las cabeceras estandar de proxy. */
export function ipDesdeCabeceras(cabeceras: Headers): string | null {
  const forwarded = cabeceras.get('x-forwarded-for');
  if (forwarded) {
    const primera = forwarded.split(',')[0]?.trim();
    if (primera) return primera;
  }

  return cabeceras.get('x-real-ip')?.trim() ?? null;
}

export function esEnvioDemasiadoRapido(renderedAt: string): boolean {
  if (!renderedAt) return false; // Sin marca de tiempo no se penaliza a nadie.

  const marca = Number(renderedAt);
  if (!Number.isFinite(marca) || marca <= 0) return false;

  const transcurrido = (Date.now() - marca) / 1000;
  return transcurrido >= 0 && transcurrido < SEGUNDOS_MINIMOS_DE_LLENADO;
}

function leerEnteroDeEntorno(nombre: string, porDefecto: number): number {
  const bruto = process.env[nombre];
  if (!bruto) return porDefecto;

  const valor = Number(bruto);
  if (!Number.isInteger(valor) || valor <= 0) {
    console.warn(
      `[contacto] ${nombre}="${bruto}" no es un entero positivo. Se usa ${porDefecto}.`
    );
    return porDefecto;
  }

  return valor;
}

export async function superaElLimitePorIp(ipHash: string | null): Promise<boolean> {
  if (!ipHash) return false;

  const maximo = leerEnteroDeEntorno('CONTACT_RATE_LIMIT_MAX', 3);
  const minutos = leerEnteroDeEntorno('CONTACT_RATE_LIMIT_WINDOW_MINUTES', 60);

  const desde = new Date(Date.now() - minutos * 60_000);

  // Se apoya en el indice `@@index([ipHash, createdAt])` del modelo.
  const enviados = await prisma.contactMessage.count({
    where: { ipHash, createdAt: { gte: desde } },
  });

  return enviados >= maximo;
}
