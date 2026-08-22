import { z } from 'zod';
import {
  booleano,
  colorHex,
  enlaceInternoOAbsoluto,
  idDeMedioOpcional,
  textoOpcional,
  textoRequerido,
  urlAbsoluta,
} from './common';

export const navLinkSchema = z.object({
  id: z.string().optional(),
  label: textoRequerido(1, 40, 'La etiqueta debe tener entre 1 y 40 caracteres.'),
  href: enlaceInternoOAbsoluto,
  isVisible: booleano.default(true),
  opensInNewTab: booleano.default(false),
});

export const siteSettingsSchema = z.object({
  siteName: textoRequerido(
    2,
    120,
    'El nombre del sitio debe tener entre 2 y 120 caracteres.'
  ),
  defaultTitle: textoRequerido(
    3,
    70,
    'El título debe tener entre 3 y 70 caracteres para verse completo en Google.'
  ),
  titleTemplate: z
    .string()
    .trim()
    .min(2, 'Este campo es obligatorio.')
    .max(60, 'Máximo 60 caracteres.')
    .refine(
      (valor) => valor.includes('%s'),
      'La plantilla debe incluir %s, que se reemplaza por el título de cada página.'
    ),
  defaultDescription: textoRequerido(
    50,
    160,
    'La descripción debe tener entre 50 y 160 caracteres.'
  ),
  keywords: z
    .array(textoRequerido(1, 40, 'Cada palabra clave puede tener hasta 40 caracteres.'))
    .max(20, 'Puedes agregar hasta 20 palabras clave.')
    .default([]),
  canonicalUrl: urlAbsoluta,
  locale: z
    .string()
    .trim()
    .regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Usa un código de idioma válido, por ejemplo es-CL.')
    .default('es-CL'),
  ogImageId: idDeMedioOpcional('La imagen seleccionada ya no existe. Elige otra.'),
  faviconId: idDeMedioOpcional('La imagen seleccionada ya no existe. Elige otra.'),
  cvAssetId: idDeMedioOpcional('El archivo seleccionado ya no existe. Elige otro.'),
  cvLabel: textoRequerido(
    2,
    60,
    'El texto del botón debe tener entre 2 y 60 caracteres.'
  ),
  themeColor: colorHex,
  accentCool: colorHex,
  accentWarm: colorHex,
  analyticsProvider: textoOpcional(40),
  analyticsId: textoOpcional(80),
  maintenanceMode: booleano.default(false),
  navLinks: z
    .array(navLinkSchema)
    .max(12, 'Puedes agregar hasta 12 enlaces de navegación.')
    .default([]),
});

export type SiteSettingsInput = z.input<typeof siteSettingsSchema>;
export type SiteSettingsParsed = z.output<typeof siteSettingsSchema>;
