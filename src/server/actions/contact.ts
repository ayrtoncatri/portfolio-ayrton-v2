'use server';

import { updateTag } from 'next/cache';
import {
  ejecutarAccion,
  exito,
  fallo,
  validar,
  type ActionResult,
} from '@/lib/actions/result';
import { requireAdmin } from '@/lib/auth';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';
import { contactSchema, type ContactInput } from '@/lib/schemas/contact';

/** Server Action de Contacto (datos del dueno, redes y disponibilidad). */
export async function guardarContacto(
  entrada: ContactInput
): Promise<ActionResult<null>> {
  return ejecutarAccion('guardarContacto', async () => {
    const usuario = await requireAdmin();

    const validacion = validar(contactSchema, entrada);
    if (!validacion.ok) return validacion.resultado;
    const datos = validacion.datos;

    const camposDelSingleton = {
      heading: datos.heading,
      intro: datos.intro,
      email: datos.email,
      phone: datos.phone,
      showPhone: datos.showPhone,
      location: datos.location,
      availabilityMessage: datos.availabilityMessage,
      isAvailable: datos.isAvailable,
      formEnabled: datos.formEnabled,
      formRecipientEmail: datos.formRecipientEmail,
      footerNote: datos.footerNote,
      updatedById: usuario.id,
    };

    await prisma.$transaction(async (tx) => {
      await tx.contactInfo.upsert({
        where: { id: SINGLETON_ID },
        create: { id: SINGLETON_ID, ...camposDelSingleton },
        update: camposDelSingleton,
      });

      await tx.socialLink.deleteMany({ where: { contactId: SINGLETON_ID } });

      if (datos.socialLinks.length > 0) {
        await tx.socialLink.createMany({
          data: datos.socialLinks.map((enlace, order) => ({
            contactId: SINGLETON_ID,
            platform: enlace.platform,
            label: enlace.label,
            url: enlace.url,
            handle: enlace.handle,
            isVisible: enlace.isVisible,
            order,
          })),
        });
      }
    });

    updateTag(CACHE_TAGS.contact);

    return exito(null, 'Datos de contacto guardados.');
  });
}

/** Marca un mensaje recibido como leido o no leido. */
export async function marcarMensajeComoLeido(
  id: string,
  isRead: boolean
): Promise<ActionResult<null>> {
  return ejecutarAccion('marcarMensajeComoLeido', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador del mensaje.');

    await prisma.contactMessage.update({ where: { id }, data: { isRead } });

    return exito(
      null,
      isRead ? 'Mensaje marcado como leído.' : 'Mensaje marcado como no leído.'
    );
  });
}

/** Archiva un mensaje: no se borra, deja de aparecer en la bandeja. */
export async function archivarMensaje(id: string): Promise<ActionResult<null>> {
  return ejecutarAccion('archivarMensaje', async () => {
    await requireAdmin();

    if (!id) return fallo<null>('Falta el identificador del mensaje.');

    await prisma.contactMessage.update({
      where: { id },
      data: { isArchived: true, isRead: true },
    });

    return exito(null, 'Mensaje archivado.');
  });
}
