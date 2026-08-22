'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { aboutSchema } from '@/lib/schemas/about';
import { guardarAbout } from '@/server/actions/about';
import type { AboutParaPanel } from '@/server/queries/about';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoTexto, Fieldset } from '../campos';
import { SelectorDeImagen, type ImagenActual } from '../selector-de-imagen';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

type Entrada = z.input<typeof aboutSchema>;
type Salida = z.output<typeof aboutSchema>;

function valoresIniciales(about: AboutParaPanel): Entrada {
  return {
    heading: about?.heading ?? '',
    subheading: about?.subheading ?? '',
    introMarkdown: about?.introMarkdown ?? '',
    valuePropTitle: about?.valuePropTitle ?? '',
    valuePropMarkdown: about?.valuePropMarkdown ?? '',
    photoId: about?.photoId ?? '',
    ctaLabel: about?.ctaLabel ?? '',
    ctaHref: about?.ctaHref ?? '',
    isPublished: about?.isPublished ?? true,
    highlights:
      about?.highlights.map((destacado) => ({
        id: destacado.id,
        title: destacado.title,
        description: destacado.description ?? '',
        iconKey: destacado.iconKey ?? '',
        isVisible: destacado.isVisible,
      })) ?? [],
    education:
      about?.education.map((item) => ({
        id: item.id,
        institution: item.institution,
        program: item.program,
        startYear: item.startYear ?? '',
        endYear: item.endYear ?? '',
        status: item.status ?? '',
        detail: item.detail ?? '',
        isVisible: item.isVisible,
      })) ?? [],
  };
}

export function AboutForm({ about }: { about: AboutParaPanel }) {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();
  const [foto, setFoto] = useState<ImagenActual>(
    about?.photo
      ? {
          id: about.photo.id,
          url: about.photo.url,
          alt: about.photo.alt,
          width: about.photo.width,
          height: about.photo.height,
        }
      : null
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    getValues,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(aboutSchema),
    defaultValues: valoresIniciales(about),
  });

  const destacados = useFieldArray({ control, name: 'highlights' });
  const formacion = useFieldArray({ control, name: 'education' });

  /** Se envia el valor crudo: el servidor revalida con el mismo esquema Zod. */
  async function enviar() {
    await ejecutar(() => guardarAbout(getValues()), {
      asignarError: (campo, mensaje) =>
        setError(campo as Path<Entrada>, { type: 'server', message: mensaje }),
    });
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-6"
      noValidate
    >
      <Fieldset titulo="Encabezado">
        <CampoTexto
          id="heading"
          etiqueta="Título"
          required
          error={errors.heading}
          {...register('heading')}
        />
        <CampoTexto
          id="subheading"
          etiqueta="Subtítulo (opcional)"
          error={errors.subheading}
          {...register('subheading')}
        />
      </Fieldset>

      <Fieldset
        titulo="Cuerpo"
        descripcion="Se escribe en Markdown y se renderiza sanitizado en el sitio público."
      >
        <CampoArea
          id="introMarkdown"
          etiqueta="Introducción"
          ayuda="Entre 50 y 8.000 caracteres."
          rows={8}
          required
          error={errors.introMarkdown}
          {...register('introMarkdown')}
        />
        <CampoTexto
          id="valuePropTitle"
          etiqueta="Título del bloque destacado (opcional)"
          error={errors.valuePropTitle}
          {...register('valuePropTitle')}
        />
        <CampoArea
          id="valuePropMarkdown"
          etiqueta="Texto del bloque destacado (opcional)"
          rows={5}
          error={errors.valuePropMarkdown}
          {...register('valuePropMarkdown')}
        />
      </Fieldset>

      <Fieldset titulo="Foto de perfil">
        <SelectorDeImagen
          etiqueta="Foto"
          ayuda="Retrato vertical sobre fondo neutro. Hoy el sitio no publica ninguna."
          folder="about"
          imagenActual={foto}
          onCambio={(mediaId, nueva) => {
            setFoto(nueva);
            setValue('photoId', mediaId ?? '', { shouldDirty: true });
          }}
        />
        <input type="hidden" {...register('photoId')} />
      </Fieldset>

      <Fieldset
        titulo="Soft skills destacadas"
        descripcion="Hasta 12. El orden es el de esta lista."
      >
        {destacados.fields.map((campo, indice) => (
          <div
            key={campo.id}
            className="flex flex-col gap-3 rounded-md border border-edge p-3"
          >
            <CampoTexto
              id={`highlight-title-${indice}`}
              etiqueta={`Título ${indice + 1}`}
              required
              error={errors.highlights?.[indice]?.title}
              {...register(`highlights.${indice}.title`)}
            />
            <CampoArea
              id={`highlight-description-${indice}`}
              etiqueta="Descripción"
              rows={3}
              error={errors.highlights?.[indice]?.description}
              {...register(`highlights.${indice}.description`)}
            />
            <div className="flex flex-wrap items-center gap-4">
              <CampoCheckbox
                id={`highlight-visible-${indice}`}
                etiqueta="Visible"
                {...register(`highlights.${indice}.isVisible`)}
              />
              <Boton variante="peligro" onClick={() => destacados.remove(indice)}>
                Quitar
              </Boton>
            </div>
          </div>
        ))}

        <Boton
          variante="secundario"
          disabled={destacados.fields.length >= 12}
          onClick={() =>
            destacados.append({
              title: '',
              description: '',
              iconKey: '',
              isVisible: true,
            })
          }
        >
          Agregar destacado
        </Boton>
      </Fieldset>

      <Fieldset titulo="Formación y logros" descripcion="Hasta 20 ítems.">
        {formacion.fields.map((campo, indice) => (
          <div
            key={campo.id}
            className="flex flex-col gap-3 rounded-md border border-edge p-3"
          >
            <CampoTexto
              id={`education-institution-${indice}`}
              etiqueta={`Institución ${indice + 1}`}
              required
              error={errors.education?.[indice]?.institution}
              {...register(`education.${indice}.institution`)}
            />
            <CampoTexto
              id={`education-program-${indice}`}
              etiqueta="Programa o título"
              required
              error={errors.education?.[indice]?.program}
              {...register(`education.${indice}.program`)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <CampoTexto
                id={`education-start-${indice}`}
                etiqueta="Año de inicio"
                type="number"
                error={errors.education?.[indice]?.startYear}
                {...register(`education.${indice}.startYear`)}
              />
              <CampoTexto
                id={`education-end-${indice}`}
                etiqueta="Año de término"
                type="number"
                error={errors.education?.[indice]?.endYear}
                {...register(`education.${indice}.endYear`)}
              />
            </div>
            <CampoTexto
              id={`education-status-${indice}`}
              etiqueta="Estado (opcional)"
              ayuda="Por ejemplo: Cursando último año, Titulado con distinción."
              error={errors.education?.[indice]?.status}
              {...register(`education.${indice}.status`)}
            />
            <CampoArea
              id={`education-detail-${indice}`}
              etiqueta="Detalle (opcional)"
              rows={2}
              error={errors.education?.[indice]?.detail}
              {...register(`education.${indice}.detail`)}
            />
            <div className="flex flex-wrap items-center gap-4">
              <CampoCheckbox
                id={`education-visible-${indice}`}
                etiqueta="Visible"
                {...register(`education.${indice}.isVisible`)}
              />
              <Boton variante="peligro" onClick={() => formacion.remove(indice)}>
                Quitar
              </Boton>
            </div>
          </div>
        ))}

        <Boton
          variante="secundario"
          disabled={formacion.fields.length >= 20}
          onClick={() =>
            formacion.append({
              institution: '',
              program: '',
              startYear: '',
              endYear: '',
              status: '',
              detail: '',
              isVisible: true,
            })
          }
        >
          Agregar formación
        </Boton>
      </Fieldset>

      <Fieldset titulo="Botón final y publicación">
        <CampoTexto
          id="ctaLabel"
          etiqueta="Texto del botón (opcional)"
          error={errors.ctaLabel}
          {...register('ctaLabel')}
        />
        <CampoTexto
          id="ctaHref"
          etiqueta="Enlace del botón (opcional)"
          error={errors.ctaHref}
          {...register('ctaHref')}
        />
        <CampoCheckbox
          id="about-published"
          etiqueta="Mostrar la sección en el sitio público"
          {...register('isPublished')}
        />
      </Fieldset>

      <div>
        <Boton type="submit" cargando={pendiente}>
          Guardar Sobre Mí
        </Boton>
      </div>
    </form>
  );
}
