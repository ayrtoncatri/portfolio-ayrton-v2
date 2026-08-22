import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-tags';
import { SINGLETON_ID } from '@/lib/constants';
import { prisma } from '@/lib/db';

/**
 * Lecturas de contacto.
 *
 * REGLA DURA: el telefono del dueno NO se expone en ninguna consulta publica,
 * aunque exista en el modelo. `fetchContactoPublico` usa un `select` explicito
 * que sencillamente no incluye `phone` ni `formRecipientEmail`, asi que ningun
 * componente del sitio publico puede filtrarlo por accidente.
 */
async function fetchContactoPublico() {
  return prisma.contactInfo.findUnique({
    where: { id: SINGLETON_ID },
    select: {
      id: true,
      heading: true,
      intro: true,
      email: true,
      location: true,
      availabilityMessage: true,
      isAvailable: true,
      formEnabled: true,
      footerNote: true,
      socialLinks: {
        where: { isVisible: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
        select: {
          id: true,
          platform: true,
          label: true,
          url: true,
          handle: true,
          order: true,
        },
      },
    },
  });
}

export type ContactoPublico = Awaited<ReturnType<typeof fetchContactoPublico>>;

export const getContacto = unstable_cache(fetchContactoPublico, ['contact'], {
  tags: [CACHE_TAGS.contact],
});

/** Lectura completa para el panel. Aqui si aparece el telefono: es su dueno. */
export async function getContactoParaPanel() {
  return prisma.contactInfo.findUnique({
    where: { id: SINGLETON_ID },
    include: {
      socialLinks: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
    },
  });
}

export type ContactoParaPanel = Awaited<ReturnType<typeof getContactoParaPanel>>;

/** Bandeja de entrada de solo lectura del panel (ADR-001, supuesto S-6). */
export async function getMensajesDeContacto(limite = 100) {
  return prisma.contactMessage.findMany({
    where: { isArchived: false },
    orderBy: { createdAt: 'desc' },
    take: limite,
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      sourcePath: true,
      isRead: true,
      wasEmailSent: true,
      emailError: true,
      createdAt: true,
    },
  });
}

export type MensajeDeContacto = Awaited<ReturnType<typeof getMensajesDeContacto>>[number];
