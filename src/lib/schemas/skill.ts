import { z } from 'zod';
import {
  booleano,
  enteroOpcionalEnRango,
  idDeMedioOpcional,
  slugSchema,
  textoOpcional,
  textoRequerido,
} from './common';

export const skillCategorySchema = z.object({
  name: textoRequerido(
    2,
    120,
    'El nombre de la categoría debe tener entre 2 y 120 caracteres.'
  ),
  slug: slugSchema,
  description: textoOpcional(400),
  iconKey: textoOpcional(40),
  isPublished: booleano.default(true),
});

export const skillSchema = z
  .object({
    categoryId: z.string().min(1, 'Selecciona una categoría.'),
    name: textoRequerido(1, 80, 'El nombre debe tener entre 1 y 80 caracteres.'),
    level: enteroOpcionalEnRango(
      0,
      100,
      'El nivel debe ser un número entre 0 y 100, o puedes dejarlo vacío.'
    ),
    iconKey: textoOpcional(40),
    iconAssetId: idDeMedioOpcional('El ícono seleccionado ya no existe. Elige otro.'),
    isPublished: booleano.default(true),
  })
  .refine((valor) => !(valor.iconKey !== null && valor.iconAssetId !== null), {
    message: 'Elige un ícono del set o sube uno propio, no ambos.',
    path: ['iconAssetId'],
  });

export type SkillCategoryInput = z.input<typeof skillCategorySchema>;
export type SkillCategoryParsed = z.output<typeof skillCategorySchema>;
export type SkillInput = z.input<typeof skillSchema>;
export type SkillParsed = z.output<typeof skillSchema>;
