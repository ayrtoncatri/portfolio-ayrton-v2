'use server';

import { headers } from 'next/headers';
import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import {
  esEnvioDemasiadoRapido,
  hashDeIp,
  ipDesdeCabeceras,
  superaElLimitePorIp,
} from '@/lib/contact/antispam';
import { enviarMensajeDeContacto } from '@/lib/contact/email';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { contactMessageSchema, type ContactMessageInput } from '@/lib/schemas/contact';

/**
 * Formulario PUBLICO de contacto. Es la unica accion del proyecto que no exige
 * sesion, asi que es tambien la unica expuesta a abuso: honeypot, tiempo minimo
 * de llenado y limite por IP (ver `src/lib/contact/antispam.ts`).
 *
 * El mensaje se guarda SIEMPRE antes de intentar el envio por correo. Si Resend
 * falla, el mensaje no se pierde: queda con `wasEmailSent = false` y el motivo.
 */

const MENSAJE_EXITO = '¡Gracias por tu mensaje! Te responderé pronto.';
const MENSAJE_ERROR_GENERICO = 'Ocurrió un error al enviar el mensaje.';

export async function enviarFormularioDeContacto(
  entrada: ContactMessageInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('enviarFormularioDeContacto', async () => {
    const validacion = validar(contactMessageSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    // Honeypot: respuesta indistinguible de un error real. Jamas se revela
    // que existe la trampa, o el siguiente bot la esquiva.
    if (datos.website.trim().length > 0) {
      console.warn('[contacto] envio descartado por honeypot.');
      return fallo<null>(MENSAJE_ERROR_GENERICO);
    }

    if (esEnvioDemasiadoRapido(datos.renderedAt)) {
      console.warn('[contacto] envio descartado por ser demasiado rapido.');
      return fallo<null>(MENSAJE_ERROR_GENERICO);
    }

    const cabeceras = await headers();
    const ipHash = hashDeIp(ipDesdeCabeceras(cabeceras));

    if (await superaElLimitePorIp(ipHash)) {
      return fallo<null>(
        'Ya enviaste varios mensajes hace poco. Intenta nuevamente más tarde o escríbeme por correo.'
      );
    }

    const contacto = await prisma.contactInfo.findUnique({
      where: { id: SINGLETON_ID },
      select: { formEnabled: true, email: true, formRecipientEmail: true },
    });

    if (!contacto) {
      console.error('[contacto] no existe ContactInfo: la base no esta sembrada.');
      return fallo<null>(MENSAJE_ERROR_GENERICO);
    }

    if (!contacto.formEnabled) {
      return fallo<null>(
        'El formulario está desactivado por ahora. Escríbeme por correo o LinkedIn.'
      );
    }

    const guardado = await prisma.contactMessage.create({
      data: {
        contactId: SINGLETON_ID,
        name: datos.name,
        email: datos.email,
        subject: datos.subject,
        message: datos.message,
        sourcePath: datos.sourcePath,
        ipHash,
        userAgent: cabeceras.get('user-agent')?.slice(0, 400) ?? null,
      },
      select: { id: true },
    });

    const destinatario =
      process.env.CONTACT_TO_EMAIL?.trim() ||
      contacto.formRecipientEmail ||
      contacto.email;

    const envio = await enviarMensajeDeContacto({
      nombre: datos.name,
      email: datos.email,
      asunto: datos.subject,
      mensaje: datos.message,
      destinatario,
      rutaDeOrigen: datos.sourcePath,
    });

    await prisma.contactMessage.update({
      where: { id: guardado.id },
      data: {
        wasEmailSent: envio.enviado,
        emailError: envio.enviado ? null : envio.motivo.slice(0, 500),
      },
    });

    // Aunque el correo falle, el mensaje SI llego: se responde exito al
    // visitante y el fallo queda registrado para el dueno.
    return exito(null, MENSAJE_EXITO);
  });
}
