import { z } from 'zod';
import {
  booleano,
  emailOpcional,
  emailSchema,
  PHONE_REGEX,
  textoOpcional,
  textoRequerido,
} from './common';

export const SOCIAL_PLATFORMS = [
  'LINKEDIN',
  'GITHUB',
  'EMAIL',
  'WHATSAPP',
  'X',
  'INSTAGRAM',
  'YOUTUBE',
  'WEBSITE',
  'OTHER',
] as const;

/** Enlaces a redes (docs/data-model.md §3.9). Acepta http/https y `mailto:`. */
export const socialLinkSchema = z.object({
  id: z.string().optional(),
  platform: z.enum(SOCIAL_PLATFORMS),
  label: textoRequerido(1, 60, 'La etiqueta debe tener entre 1 y 60 caracteres.'),
  url: z
    .string()
    .trim()
    .min(1, 'Este campo es obligatorio.')
    .max(500, 'Máximo 500 caracteres.')
    .refine(
      (valor) => /^https?:\/\/\S+$/i.test(valor) || /^mailto:\S+@\S+$/i.test(valor),
      'Ingresa una URL válida que comience con http:// o https://'
    ),
  handle: textoOpcional(80),
  isVisible: booleano.default(true),
});

export const contactSchema = z
  .object({
    heading: textoRequerido(2, 120, 'El título debe tener entre 2 y 120 caracteres.'),
    intro: textoOpcional(600),
    email: emailSchema,
    phone: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((valor) => (valor === undefined || valor === '' ? null : valor))
      .refine(
        (valor) => valor === null || PHONE_REGEX.test(valor),
        'Ingresa un teléfono válido (por ejemplo +56 9 1234 5678).'
      ),
    showPhone: booleano.default(false),
    location: textoOpcional(120),
    availabilityMessage: textoOpcional(400, 'Máximo 400 caracteres.'),
    isAvailable: booleano.default(true),
    formEnabled: booleano.default(true),
    formRecipientEmail: emailOpcional,
    footerNote: textoOpcional(400),
    socialLinks: z
      .array(socialLinkSchema)
      .max(9, 'Puedes agregar hasta 9 redes sociales.')
      .default([])
      .refine(
        (enlaces) => new Set(enlaces.map((e) => e.platform)).size === enlaces.length,
        'Ya tienes un enlace para esa red social.'
      ),
  })
  .refine((valor) => !valor.showPhone || valor.phone !== null, {
    message: 'Para mostrar el teléfono primero debes ingresarlo.',
    path: ['phone'],
  });

/**
 * Formulario publico de contacto (docs/data-model.md §7).
 *
 * `website` es el honeypot: es un campo oculto que ningun humano rellena. Si
 * llega con contenido, la accion responde con el mensaje generico de error y
 * NUNCA revela que existe la trampa.
 */
export const contactMessageSchema = z.object({
  name: textoRequerido(2, 120, 'Ingresa tu nombre.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Ingresa un correo electrónico válido para poder responderte.')
    .max(255, 'Máximo 255 caracteres.')
    .pipe(z.email('Ingresa un correo electrónico válido para poder responderte.')),
  subject: textoOpcional(160),
  message: textoRequerido(10, 5000, 'El mensaje debe tener entre 10 y 5.000 caracteres.'),
  /** Honeypot antispam. Debe llegar vacio. */
  website: z.string().optional().default(''),
  /** Marca de tiempo de apertura del formulario, para descartar envios instantaneos. */
  renderedAt: z.string().optional().default(''),
  sourcePath: textoOpcional(200),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactParsed = z.output<typeof contactSchema>;
export type ContactMessageInput = z.input<typeof contactMessageSchema>;
export type ContactMessageParsed = z.output<typeof contactMessageSchema>;
