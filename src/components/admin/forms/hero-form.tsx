'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { heroSchema } from '@/lib/schemas/hero';
import { guardarHero } from '@/server/actions/hero';
import type { HeroParaPanel } from '@/server/queries/hero';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoSelect, CampoTexto, Fieldset } from '../campos';
import { SelectorDeImagen, type ImagenActual } from '../selector-de-imagen';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

type Entrada = z.input<typeof heroSchema>;
type Salida = z.output<typeof heroSchema>;

const VARIANTES = [
  { valor: 'PRIMARY', texto: 'Principal' },
  { valor: 'SECONDARY', texto: 'Secundario' },
  { valor: 'GHOST', texto: 'Discreto' },
];

function valoresIniciales(hero: HeroParaPanel): Entrada {
  return {
    eyebrow: hero?.eyebrow ?? '',
    title: hero?.title ?? '',
    subtitle: hero?.subtitle ?? '',
    shortDescription: hero?.shortDescription ?? '',
    location: hero?.location ?? '',
    backgroundImageId: hero?.backgroundImageId ?? '',
    overlayOpacity: hero?.overlayOpacity ?? 60,
    isPublished: hero?.isPublished ?? true,
    ctas:
      hero?.ctas.map((cta) => ({
        id: cta.id,
        label: cta.label,
        href: cta.href,
        variant: cta.variant,
        isDownload: cta.isDownload,
        opensInNewTab: cta.opensInNewTab,
        isVisible: cta.isVisible,
      })) ?? [],
  };
}

export function HeroForm({ hero }: { hero: HeroParaPanel }) {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();
  const [imagen, setImagen] = useState<ImagenActual>(
    hero?.backgroundImage
      ? {
          id: hero.backgroundImage.id,
          url: hero.backgroundImage.url,
          alt: hero.backgroundImage.alt,
          width: hero.backgroundImage.width,
          height: hero.backgroundImage.height,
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
    resolver: zodResolver(heroSchema),
    defaultValues: valoresIniciales(hero),
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'ctas' });

  /**
   * Se envia el valor CRUDO del formulario: la Server Action revalida con el
   * MISMO esquema Zod y ese esquema espera la forma de entrada, no la ya
   * transformada por el resolver.
   */
  async function enviar() {
    await ejecutar(() => guardarHero(getValues()), {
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
      <Fieldset titulo="Textos">
        <CampoTexto
          id="eyebrow"
          etiqueta="Línea superior (opcional)"
          ayuda="Texto pequeño sobre el título. En el sitio actual son runas decorativas."
          error={errors.eyebrow}
          {...register('eyebrow')}
        />
        <CampoTexto
          id="title"
          etiqueta="Título"
          required
          error={errors.title}
          {...register('title')}
        />
        <CampoTexto
          id="subtitle"
          etiqueta="Subtítulo"
          required
          error={errors.subtitle}
          {...register('subtitle')}
        />
        <CampoArea
          id="shortDescription"
          etiqueta="Descripción corta"
          ayuda="Entre 20 y 400 caracteres."
          required
          error={errors.shortDescription}
          {...register('shortDescription')}
        />
        <CampoTexto
          id="location"
          etiqueta="Ubicación"
          ayuda="Escribe solo el dato: las runas decorativas las pone el diseño."
          required
          error={errors.location}
          {...register('location')}
        />
      </Fieldset>

      <Fieldset
        titulo="Imagen de fondo"
        descripcion="Se sube por el adaptador de storage configurado en STORAGE_DRIVER."
      >
        <SelectorDeImagen
          etiqueta="Fondo del hero"
          folder="hero"
          imagenActual={imagen}
          onCambio={(mediaId, nueva) => {
            setImagen(nueva);
            setValue('backgroundImageId', mediaId ?? '', { shouldDirty: true });
          }}
        />
        <input type="hidden" {...register('backgroundImageId')} />

        <CampoTexto
          id="overlayOpacity"
          etiqueta="Opacidad de la capa oscura (%)"
          ayuda="0 = imagen a la vista, 100 = fondo totalmente oscuro."
          type="number"
          min={0}
          max={100}
          error={errors.overlayOpacity}
          {...register('overlayOpacity')}
        />
      </Fieldset>

      <Fieldset titulo="Botones" descripcion="Máximo 3. El orden es el de esta lista.">
        {fields.length === 0 ? (
          <p className="text-xs text-muted">
            Todavía no hay botones. El hero se muestra sin llamadas a la acción.
          </p>
        ) : null}

        {fields.map((campo, indice) => (
          <div
            key={campo.id}
            className="flex flex-col gap-3 rounded-md border border-edge p-3"
          >
            <CampoTexto
              id={`cta-label-${indice}`}
              etiqueta={`Texto del botón ${indice + 1}`}
              required
              error={errors.ctas?.[indice]?.label}
              {...register(`ctas.${indice}.label`)}
            />
            <CampoTexto
              id={`cta-href-${indice}`}
              etiqueta="Enlace"
              ayuda="Una ruta del sitio (/proyectos) o una URL completa. Para el CV usa /api/cv."
              required
              error={errors.ctas?.[indice]?.href}
              {...register(`ctas.${indice}.href`)}
            />
            <CampoSelect
              id={`cta-variant-${indice}`}
              etiqueta="Estilo"
              opciones={VARIANTES}
              {...register(`ctas.${indice}.variant`)}
            />
            <div className="flex flex-wrap gap-4">
              <CampoCheckbox
                id={`cta-download-${indice}`}
                etiqueta="Es una descarga"
                {...register(`ctas.${indice}.isDownload`)}
              />
              <CampoCheckbox
                id={`cta-blank-${indice}`}
                etiqueta="Abrir en una pestaña nueva"
                {...register(`ctas.${indice}.opensInNewTab`)}
              />
              <CampoCheckbox
                id={`cta-visible-${indice}`}
                etiqueta="Visible"
                {...register(`ctas.${indice}.isVisible`)}
              />
            </div>
            <Boton variante="peligro" onClick={() => remove(indice)}>
              Quitar botón
            </Boton>
          </div>
        ))}

        <Boton
          variante="secundario"
          disabled={fields.length >= 3}
          onClick={() =>
            append({
              label: '',
              href: '/',
              variant: 'PRIMARY',
              isDownload: false,
              opensInNewTab: false,
              isVisible: true,
            })
          }
        >
          Agregar botón
        </Boton>
      </Fieldset>

      <Fieldset titulo="Publicación">
        <CampoCheckbox
          id="isPublished"
          etiqueta="Mostrar el hero en el sitio público"
          {...register('isPublished')}
        />
      </Fieldset>

      <div>
        <Boton type="submit" cargando={pendiente}>
          Guardar hero
        </Boton>
      </div>
    </form>
  );
}
