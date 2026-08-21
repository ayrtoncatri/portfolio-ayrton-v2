import { z } from 'zod';
import {
  booleano,
  enteroEnRango,
  idDeMedioOpcional,
  slugSchema,
  textoOpcional,
  textoRequerido,
  urlOpcional,
} from './common';

/** Imagen de la galeria de un proyecto (docs/data-model.md §3.6). */
export const projectImageSchema = z.object({
  id: z.string().optional(),
  mediaId: z.string().min(1, 'Selecciona una imagen.'),
  altOverride: textoOpcional(160),
  caption: textoOpcional(300),
  isVisible: booleano.default(true),
});

export const projectSchema = z
  .object({
    title: textoRequerido(3, 140, 'El título debe tener entre 3 y 140 caracteres.'),
    slug: slugSchema,
    category: textoRequerido(2, 80, 'Indica la categoría del proyecto.'),
    role: textoRequerido(2, 140, 'Indica tu rol en el proyecto.'),
    client: textoOpcional(140),
    year: enteroEnRango(2000, 2100, 'Ingresa un año entre 2000 y 2100.'),
    summary: textoRequerido(
      20,
      600,
      'El resumen de la tarjeta debe tener entre 20 y 600 caracteres.'
    ),
    description: textoRequerido(
      20,
      900,
      'La descripción debe tener entre 20 y 900 caracteres.'
    ),
    contentMarkdown: z
      .string()
      .max(20000, 'El contenido no puede superar los 20.000 caracteres.')
      .default(''),
    demoUrl: urlOpcional,
    repoUrl: urlOpcional,
    coverImageId: idDeMedioOpcional('La imagen seleccionada ya no existe. Elige otra.'),
    ogImageId: idDeMedioOpcional('La imagen seleccionada ya no existe. Elige otra.'),
    seoTitle: textoOpcional(
      70,
      'El título SEO no debería superar los 70 caracteres para verse completo en Google.'
    ),
    seoDescription: textoOpcional(
      160,
      'La descripción SEO no debería superar los 160 caracteres.'
    ),
    isFeatured: booleano.default(false),
    isPublished: booleano.default(true),
    images: z
      .array(projectImageSchema)
      .max(12, 'Puedes agregar hasta 12 imágenes por proyecto.')
      .default([]),
    tags: z
      .array(textoRequerido(1, 60, 'Cada tecnología debe tener entre 1 y 60 caracteres.'))
      .max(20, 'Puedes agregar hasta 20 tecnologías.')
      .default([]),
  })
  .refine((valor) => !valor.isPublished || valor.coverImageId !== null, {
    message: 'Para publicar un proyecto necesitas una imagen de portada.',
    path: ['coverImageId'],
  });

export type ProjectInput = z.input<typeof projectSchema>;
export type ProjectParsed = z.output<typeof projectSchema>;
