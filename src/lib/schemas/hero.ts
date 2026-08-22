import { z } from 'zod';
import {
  booleano,
  enlaceInternoOAbsoluto,
  enteroEnRango,
  idDeMedioOpcional,
  textoOpcional,
  textoRequerido,
} from './common';

/** Botones CTA del hero (docs/data-model.md §3.3 y §7). */
export const heroCtaSchema = z.object({
  id: z.string().optional(),
  label: textoRequerido(2, 40, 'El texto del botón debe tener entre 2 y 40 caracteres.'),
  href: enlaceInternoOAbsoluto,
  variant: z.enum(['PRIMARY', 'SECONDARY', 'GHOST']).default('PRIMARY'),
  isDownload: booleano.default(false),
  opensInNewTab: booleano.default(false),
  isVisible: booleano.default(true),
});

export const heroSchema = z.object({
  eyebrow: textoOpcional(80),
  title: textoRequerido(2, 60, 'El título del hero debe tener entre 2 y 60 caracteres.'),
  subtitle: textoRequerido(2, 120, 'El subtítulo debe tener entre 2 y 120 caracteres.'),
  shortDescription: textoRequerido(
    20,
    400,
    'La descripción corta debe tener entre 20 y 400 caracteres.'
  ),
  location: textoRequerido(2, 80, 'Indica tu ubicación (entre 2 y 80 caracteres).'),
  backgroundImageId: idDeMedioOpcional(
    'La imagen seleccionada ya no existe. Elige otra.'
  ),
  overlayOpacity: enteroEnRango(0, 100, 'La opacidad debe ser un número entre 0 y 100.'),
  isPublished: booleano.default(true),
  ctas: z
    .array(heroCtaSchema)
    .max(3, 'Puedes tener como máximo 3 botones en el hero.')
    .default([]),
});

export type HeroInput = z.input<typeof heroSchema>;
export type HeroParsed = z.output<typeof heroSchema>;
export type HeroCtaParsed = z.output<typeof heroCtaSchema>;
