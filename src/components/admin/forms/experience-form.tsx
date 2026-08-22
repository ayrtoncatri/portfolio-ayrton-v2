'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFieldArray, useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { experienceSchema } from '@/lib/schemas/experience';
import { actualizarExperiencia, crearExperiencia } from '@/server/actions/experience';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoTexto, Fieldset } from '../campos';
import { SelectorDeImagen, type ImagenActual } from '../selector-de-imagen';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

type Entrada = z.input<typeof experienceSchema>;
type Salida = z.output<typeof experienceSchema>;

export type ExperienciaEditable = {
  id: string;
  company: string;
  role: string;
  employmentType: string | null;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  periodLabel: string;
  summary: string;
  companyUrl: string | null;
  logoId: string | null;
  isPublished: boolean;
  achievements: { id: string; text: string; isVisible: boolean }[];
  tags: string[];
  logo: ImagenActual;
} | null;

function valoresIniciales(experiencia: ExperienciaEditable): Entrada {
  return {
    company: experiencia?.company ?? '',
    role: experiencia?.role ?? '',
    employmentType: experiencia?.employmentType ?? '',
    location: experiencia?.location ?? '',
    startDate: experiencia?.startDate ?? '',
    endDate: experiencia?.endDate ?? '',
    isCurrent: experiencia?.isCurrent ?? false,
    periodLabel: experiencia?.periodLabel ?? '',
    summary: experiencia?.summary ?? '',
    companyUrl: experiencia?.companyUrl ?? '',
    logoId: experiencia?.logoId ?? '',
    isPublished: experiencia?.isPublished ?? true,
    achievements:
      experiencia?.achievements.map((logro) => ({
        id: logro.id,
        text: logro.text,
        isVisible: logro.isVisible,
      })) ?? [],
    tags: experiencia?.tags ?? [],
  };
}

export function ExperienceForm({ experiencia }: { experiencia: ExperienciaEditable }) {
  const router = useRouter();
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();
  const [logo, setLogo] = useState<ImagenActual>(experiencia?.logo ?? null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    getValues,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(experienceSchema),
    defaultValues: valoresIniciales(experiencia),
  });

  const logros = useFieldArray({ control, name: 'achievements' });
  const tagsIniciales = getValues('tags') ?? [];

  /**
   * Se envia el valor CRUDO del formulario, no el que devuelve el resolver ya
   * transformado. La Server Action vuelve a pasar el mismo esquema Zod, y ese
   * esquema espera la forma de entrada (fechas como "YYYY-MM-DD", no `Date`).
   * Mandar la salida transformada haria fallar la revalidacion del servidor.
   */
  async function enviar() {
    const valores = getValues();

    const asignarError = (campo: string, mensaje: string) =>
      setError(campo as Path<Entrada>, { type: 'server', message: mensaje });

    if (experiencia) {
      await ejecutar(() => actualizarExperiencia(experiencia.id, valores), {
        asignarError,
      });
      return;
    }

    await ejecutar(() => crearExperiencia(valores), {
      asignarError,
      refrescar: false,
      alExito: (data) => router.push(`/admin/experiencia/${data.id}`),
    });
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-6"
      noValidate
    >
      <Fieldset titulo="Cargo">
        <CampoTexto
          id="company"
          etiqueta="Empresa"
          required
          error={errors.company}
          {...register('company')}
        />
        <CampoTexto
          id="role"
          etiqueta="Cargo"
          required
          error={errors.role}
          {...register('role')}
        />
        <CampoTexto
          id="employmentType"
          etiqueta="Modalidad (opcional)"
          ayuda="Por ejemplo: Jornada completa, Práctica, Freelance."
          error={errors.employmentType}
          {...register('employmentType')}
        />
        <CampoTexto
          id="location"
          etiqueta="Ubicación"
          required
          error={errors.location}
          {...register('location')}
        />
        <CampoTexto
          id="companyUrl"
          etiqueta="Sitio de la empresa (opcional)"
          error={errors.companyUrl}
          {...register('companyUrl')}
        />
      </Fieldset>

      <Fieldset
        titulo="Fechas"
        descripcion="Las fechas ordenan y filtran; la etiqueta es lo que se muestra."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <CampoTexto
            id="startDate"
            etiqueta="Inicio"
            type="date"
            required
            error={errors.startDate}
            {...register('startDate')}
          />
          <CampoTexto
            id="endDate"
            etiqueta="Término"
            ayuda="Déjalo vacío si sigues en el cargo."
            type="date"
            error={errors.endDate}
            {...register('endDate')}
          />
        </div>
        <CampoCheckbox
          id="isCurrent"
          etiqueta="Sigo trabajando aquí"
          {...register('isCurrent')}
        />
        <CampoTexto
          id="periodLabel"
          etiqueta="Período mostrado"
          ayuda='Texto libre, como "Agosto 2024 – Julio 2025".'
          required
          error={errors.periodLabel}
          {...register('periodLabel')}
        />
      </Fieldset>

      <Fieldset titulo="Contenido">
        <CampoArea
          id="summary"
          etiqueta="Descripción del rol"
          rows={4}
          required
          error={errors.summary}
          {...register('summary')}
        />

        <div className="flex flex-col gap-3">
          <p className="font-sans text-sm font-medium text-parchment">
            Logros de impacto
          </p>
          {logros.fields.map((campo, indice) => (
            <div
              key={campo.id}
              className="flex flex-col gap-2 rounded-md border border-edge p-3"
            >
              <CampoArea
                id={`achievement-${indice}`}
                etiqueta={`Logro ${indice + 1}`}
                rows={3}
                required
                error={errors.achievements?.[indice]?.text}
                {...register(`achievements.${indice}.text`)}
              />
              <div className="flex flex-wrap items-center gap-4">
                <CampoCheckbox
                  id={`achievement-visible-${indice}`}
                  etiqueta="Visible"
                  {...register(`achievements.${indice}.isVisible`)}
                />
                <Boton variante="peligro" onClick={() => logros.remove(indice)}>
                  Quitar
                </Boton>
              </div>
            </div>
          ))}

          <Boton
            variante="secundario"
            disabled={logros.fields.length >= 15}
            onClick={() => logros.append({ text: '', isVisible: true })}
          >
            Agregar logro
          </Boton>
        </div>
      </Fieldset>

      <Fieldset
        titulo="Tecnologías"
        descripcion="Una por línea. Se guardan como etiquetas compartidas con los proyectos."
      >
        <CampoArea
          id="tags"
          etiqueta="Tecnologías"
          rows={5}
          defaultValue={tagsIniciales.join('\n')}
          onChange={(evento) =>
            setValue(
              'tags',
              evento.target.value
                .split('\n')
                .map((linea) => linea.trim())
                .filter((linea) => linea.length > 0),
              { shouldDirty: true }
            )
          }
        />
      </Fieldset>

      <Fieldset titulo="Logo y publicación">
        <SelectorDeImagen
          etiqueta="Logo de la empresa (opcional)"
          folder="experience"
          imagenActual={logo}
          onCambio={(mediaId, nueva) => {
            setLogo(nueva);
            setValue('logoId', mediaId ?? '', { shouldDirty: true });
          }}
        />
        <input type="hidden" {...register('logoId')} />
        <CampoCheckbox
          id="experience-published"
          etiqueta="Publicada en el sitio"
          {...register('isPublished')}
        />
      </Fieldset>

      <div>
        <Boton type="submit" cargando={pendiente}>
          {experiencia ? 'Guardar cambios' : 'Crear experiencia'}
        </Boton>
      </div>
    </form>
  );
}
