'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { loginSchema } from '@/lib/schemas/admin-user';
import { iniciarSesion } from '@/server/actions/auth';
import { Button } from '@/components/ui/button';
import { CampoTexto } from '../campos';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

/**
 * Formulario de acceso al panel.
 *
 * Usa EL MISMO `loginSchema` que la Server Action (ADR-001 §10.1): la
 * validacion del cliente es solo comodidad, la que manda es la del servidor.
 */

type Entrada = z.input<typeof loginSchema>;
type Salida = z.output<typeof loginSchema>;

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();

  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function enviar() {
    await ejecutar(() => iniciarSesion(getValues(), redirectTo), {
      refrescar: false,
      asignarError: (campo, mensaje) => {
        if (campo === 'email' || campo === 'password') {
          setError(campo, { type: 'server', message: mensaje });
        }
      },
      alExito: (data) => {
        router.replace(data.destino);
        // `refresh` fuerza a los Server Components a releer la sesion recien creada.
        router.refresh();
      },
    });
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-4"
      noValidate
    >
      <CampoTexto
        id="email"
        etiqueta="Correo"
        type="email"
        autoComplete="username"
        required
        error={errors.email}
        {...register('email')}
      />

      <CampoTexto
        id="password"
        etiqueta="Contraseña"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
        {...register('password')}
      />

      <Button
        type="submit"
        className="mt-1 w-full"
        cargando={pendiente}
        textoDeCarga="Entrando…"
      >
        Entrar
      </Button>
    </form>
  );
}
