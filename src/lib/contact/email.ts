import { Resend } from 'resend';

/**
 * Envio del mensaje de contacto por Resend.
 *
 * Regla de diseno: el correo NUNCA puede hacer que se pierda un mensaje. El
 * mensaje se guarda primero en `ContactMessage` y solo despues se intenta
 * enviar; si el envio falla, se registra `wasEmailSent = false` junto al error
 * y el dueno lo ve igual en la bandeja del panel.
 */

export type ResultadoDeEnvio = { enviado: true } | { enviado: false; motivo: string };

export type MensajeDeContactoParaEnviar = {
  nombre: string;
  email: string;
  asunto: string | null;
  mensaje: string;
  destinatario: string;
  rutaDeOrigen: string | null;
};

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function enviarMensajeDeContacto(
  datos: MensajeDeContactoParaEnviar
): Promise<ResultadoDeEnvio> {
  const apiKey = process.env.RESEND_API_KEY;
  const remitente = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey) {
    const motivo =
      'RESEND_API_KEY no esta configurada: el mensaje quedo guardado pero no se envio por correo.';
    console.warn(`[contacto] ${motivo}`);
    return { enviado: false, motivo };
  }

  if (!remitente) {
    const motivo =
      'CONTACT_FROM_EMAIL no esta configurada: Resend necesita un remitente verificado.';
    console.warn(`[contacto] ${motivo}`);
    return { enviado: false, motivo };
  }

  const asunto = datos.asunto
    ? `Portfolio · ${datos.asunto}`
    : `Portfolio · nuevo mensaje de ${datos.nombre}`;

  const cuerpoTexto = [
    `Nombre: ${datos.nombre}`,
    `Correo: ${datos.email}`,
    datos.asunto ? `Asunto: ${datos.asunto}` : null,
    datos.rutaDeOrigen ? `Enviado desde: ${datos.rutaDeOrigen}` : null,
    '',
    datos.mensaje,
  ]
    .filter((linea): linea is string => linea !== null)
    .join('\n');

  try {
    const resend = new Resend(apiKey);

    const respuesta = await resend.emails.send({
      from: remitente,
      to: datos.destinatario,
      // Responder al correo abre directamente la respuesta al remitente real.
      replyTo: datos.email,
      subject: asunto,
      text: cuerpoTexto,
      html: `<pre style="font-family:ui-monospace,monospace;white-space:pre-wrap">${escaparHtml(
        cuerpoTexto
      )}</pre>`,
    });

    if (respuesta.error) {
      const motivo = `${respuesta.error.name}: ${respuesta.error.message}`;
      console.error('[contacto] Resend rechazo el envio:', respuesta.error);
      return { enviado: false, motivo };
    }

    return { enviado: true };
  } catch (error) {
    const motivo = error instanceof Error ? error.message : String(error);
    console.error('[contacto] error de red al llamar a Resend:', error);
    return { enviado: false, motivo };
  }
}
