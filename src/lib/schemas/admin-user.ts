import { z } from 'zod';
import { emailSchema, textoRequerido } from './common';

/** Mensajes de autenticacion (docs/data-model.md §7). */
export const MENSAJES_AUTH = {
  credencialesInvalidas: 'Correo o contraseña incorrectos.',
  cuentaBloqueada: 'Demasiados intentos fallidos. Intenta nuevamente en unos minutos.',
  cuentaInactiva: 'Esta cuenta está desactivada.',
  errorInesperado: 'No se pudo iniciar sesión. Intenta nuevamente en unos minutos.',
} as const;

export const loginSchema = z.object({
  email: emailSchema,
  // No se valida la fortaleza al iniciar sesion: solo que no venga vacia.
  // Cualquier otra pista ayudaria a un atacante a enumerar cuentas.
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

const passwordFuerte = z
  .string()
  .min(
    12,
    'La contraseña debe tener al menos 12 caracteres, con mayúsculas, minúsculas y números.'
  )
  .max(200, 'Máximo 200 caracteres.')
  .refine(
    (valor) => /[a-z]/.test(valor) && /[A-Z]/.test(valor) && /[0-9]/.test(valor),
    'La contraseña debe tener al menos 12 caracteres, con mayúsculas, minúsculas y números.'
  );

export const cambioPasswordSchema = z
  .object({
    passwordActual: z.string().min(1, 'Ingresa tu contraseña actual.'),
    passwordNueva: passwordFuerte,
    confirmacion: z.string().min(1, 'Repite la contraseña nueva.'),
  })
  .refine((valor) => valor.passwordNueva === valor.confirmacion, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmacion'],
  });

export const crearAdminSchema = z.object({
  email: emailSchema,
  name: textoRequerido(2, 80, 'El nombre debe tener entre 2 y 80 caracteres.'),
  password: passwordFuerte,
});

export type LoginInput = z.input<typeof loginSchema>;
export type CambioPasswordInput = z.input<typeof cambioPasswordSchema>;
export type CrearAdminInput = z.input<typeof crearAdminSchema>;
