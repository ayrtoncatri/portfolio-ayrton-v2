'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { cambioPasswordSchema } from '@/lib/schemas/admin-user';
import { cambiarPassword } from '@/server/actions/auth';
import { Boton } from '../boton';
import { CampoTexto, Fieldset } from '../campos';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

type Entrada = z.input<typeof cambioPasswordSchema>;
type Salida = z.output<typeof cambioPasswordSchema>;

export function PasswordForm() {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(cambioPasswordSchema),
    defaultValues: { passwordActual: '', passwordNueva: '', confirmacion: '' },
  });

  async function enviar() {
    const ok = await ejecutar(() => cambiarPassword(getValues()), {
      refrescar: false,
      asignarError: (campo, mensaje) =>
        setError(campo as Path<Entrada>, { type: 'server', message: mensaje }),
    });

    // Nunca se dejan contrasenas escritas en el DOM despues de un cambio exitoso.
    if (ok) reset();
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-6"
      noValidate
    >
      <Fieldset
        titulo="Cambiar contraseña"
        descripcion="Mínimo 12 caracteres, con mayúsculas, minúsculas y números."
      >
        <CampoTexto
          id="passwordActual"
          etiqueta="Contraseña actual"
          type="password"
          autoComplete="current-password"
          required
          error={errors.passwordActual}
          {...register('passwordActual')}
        />
        <CampoTexto
          id="passwordNueva"
          etiqueta="Contraseña nueva"
          type="password"
          autoComplete="new-password"
          required
          error={errors.passwordNueva}
          {...register('passwordNueva')}
        />
        <CampoTexto
          id="confirmacion"
          etiqueta="Repite la contraseña nueva"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirmacion}
          {...register('confirmacion')}
        />

        <div>
          <Boton type="submit" cargando={pendiente}>
            Cambiar contraseña
          </Boton>
        </div>
      </Fieldset>
    </form>
  );
}
