import { z } from 'zod';
import {
  booleano,
  enteroOpcionalEnRango,
  idDeMedioOpcional,
  textoOpcional,
  textoRequerido,
} from './common';

/** Soft skills destacadas (docs/data-model.md §3.4). */
export const aboutHighlightSchema = z.object({
  id: z.string().optional(),
  title: textoRequerido(3, 80, 'El título debe tener entre 3 y 80 caracteres.'),
  description: textoOpcional(500),
  iconKey: textoOpcional(40),
  isVisible: booleano.default(true),
});

/** Formacion y logros (docs/data-model.md §3.4 y §7). */
export const educationItemSchema = z
  .object({
    id: z.string().optional(),
    institution: textoRequerido(
      2,
      120,
      'Indica la institución (entre 2 y 120 caracteres).'
    ),
    program: textoRequerido(
      2,
      160,
      'Indica la carrera o programa (entre 2 y 160 caracteres).'
    ),
    startYear: enteroOpcionalEnRango(1980, 2100, 'Ingresa un año entre 1980 y 2100.'),
    endYear: enteroOpcionalEnRango(1980, 2100, 'Ingresa un año entre 1980 y 2100.'),
    status: textoOpcional(80),
    detail: textoOpcional(500),
    isVisible: booleano.default(true),
  })
  .refine(
    (valor) =>
      valor.startYear === null ||
      valor.endYear === null ||
      valor.endYear >= valor.startYear,
    {
      message: 'El año de término no puede ser anterior al de inicio.',
      path: ['endYear'],
    }
  );

export const aboutSchema = z
  .object({
    heading: textoRequerido(3, 120, 'El título debe tener entre 3 y 120 caracteres.'),
    subheading: textoOpcional(200),
    introMarkdown: textoRequerido(
      50,
      8000,
      'La introducción debe tener entre 50 y 8.000 caracteres.'
    ),
    valuePropTitle: textoOpcional(120),
    valuePropMarkdown: textoOpcional(4000, 'Máximo 4.000 caracteres.'),
    photoId: idDeMedioOpcional('La foto seleccionada ya no existe. Elige otra.'),
    ctaLabel: textoOpcional(60),
    ctaHref: textoOpcional(500),
    isPublished: booleano.default(true),
    highlights: z
      .array(aboutHighlightSchema)
      .max(12, 'Puedes agregar hasta 12 destacados.')
      .default([]),
    education: z
      .array(educationItemSchema)
      .max(20, 'Puedes agregar hasta 20 ítems de formación.')
      .default([]),
  })
  .refine(
    (valor) =>
      (valor.ctaLabel === null && valor.ctaHref === null) ||
      (valor.ctaLabel !== null && valor.ctaHref !== null),
    {
      message: 'Si agregas un botón, completa el texto y el enlace.',
      path: ['ctaHref'],
    }
  );

export type AboutInput = z.input<typeof aboutSchema>;
export type AboutParsed = z.output<typeof aboutSchema>;
