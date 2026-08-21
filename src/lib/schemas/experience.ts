import { z } from 'zod';
import {
  booleano,
  fechaOpcional,
  fechaRequerida,
  idDeMedioOpcional,
  textoOpcional,
  textoRequerido,
  urlOpcional,
} from './common';

/** Logros de impacto de una experiencia (docs/data-model.md §3.5). */
export const experienceAchievementSchema = z.object({
  id: z.string().optional(),
  text: textoRequerido(10, 600, 'Cada logro debe tener entre 10 y 600 caracteres.'),
  isVisible: booleano.default(true),
});

export const experienceSchema = z
  .object({
    company: textoRequerido(
      2,
      120,
      'El nombre de la empresa debe tener entre 2 y 120 caracteres.'
    ),
    role: textoRequerido(2, 160, 'El cargo debe tener entre 2 y 160 caracteres.'),
    employmentType: textoOpcional(60),
    location: textoRequerido(2, 160, 'Indica la ubicación del cargo.'),
    startDate: fechaRequerida('Selecciona una fecha de inicio válida.'),
    endDate: fechaOpcional('Selecciona una fecha de término válida.'),
    isCurrent: booleano.default(false),
    periodLabel: textoRequerido(
      2,
      80,
      'El período mostrado debe tener entre 2 y 80 caracteres.'
    ),
    summary: textoRequerido(
      20,
      1500,
      'La descripción debe tener entre 20 y 1.500 caracteres.'
    ),
    companyUrl: urlOpcional,
    logoId: idDeMedioOpcional('La imagen seleccionada ya no existe. Elige otra.'),
    isPublished: booleano.default(true),
    achievements: z
      .array(experienceAchievementSchema)
      .max(15, 'Puedes agregar hasta 15 logros.')
      .default([]),
    tags: z
      .array(textoRequerido(1, 60, 'Cada tecnología debe tener entre 1 y 60 caracteres.'))
      .max(20, 'Puedes agregar hasta 20 tecnologías.')
      .default([]),
  })
  .refine(
    (valor) => {
      const limite = new Date();
      limite.setFullYear(limite.getFullYear() + 1);
      return valor.startDate <= limite;
    },
    { message: 'Selecciona una fecha de inicio válida.', path: ['startDate'] }
  )
  .refine((valor) => valor.endDate === null || valor.endDate >= valor.startDate, {
    message: 'La fecha de término no puede ser anterior a la de inicio.',
    path: ['endDate'],
  })
  .refine((valor) => !valor.isCurrent || valor.endDate === null, {
    message: 'Si marcaste "trabajo actual", deja vacía la fecha de término.',
    path: ['endDate'],
  });

export type ExperienceInput = z.input<typeof experienceSchema>;
export type ExperienceParsed = z.output<typeof experienceSchema>;
