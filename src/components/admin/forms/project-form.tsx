'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { projectSchema } from '@/lib/schemas/project';
import { actualizarProyecto, crearProyecto } from '@/server/actions/projects';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoTexto, Fieldset } from '../campos';
import { useAvisoDeErrores } from '../errores-de-formulario';
import {
  GaleriaDeProyecto,
  type ImagenDeGaleria,
  type MedioDeBiblioteca,
} from '../galeria-de-proyecto';
import { SelectorDeImagen, type ImagenActual } from '../selector-de-imagen';
import { useAccion } from '../usar-accion';

/**
 * Formulario de proyecto (brief §5).
 *
 * Valida en el cliente con EL MISMO `projectSchema` que revalida la Server
 * Action: una sola fuente de verdad, tal como fija el ADR-001 §10.1.
 *
 * Dos cosas que este formulario aprendió por las malas:
 *
 *  - **QA-012.** El esquema exige portada para publicar y cuelga el error de
 *    `coverImageId`, que aquí es un `<input hidden>`. Sin un sitio donde
 *    pintarlo, el botón "Crear proyecto" no hacía nada visible. Ahora el
 *    mensaje aparece dentro del selector de portada Y además se anuncia con un
 *    toast desde `avisarDeErrores`.
 *  - **La galería** ya viajaba en el estado y ya se guardaba en transacción,
 *    pero no había forma de editarla. `GaleriaDeProyecto` cubre agregar,
 *    quitar, reordenar, y el `alt` y el pie de foto de cada imagen.
 */

type Entrada = z.input<typeof projectSchema>;
type Salida = z.output<typeof projectSchema>;

export type ProyectoEditable = {
  id: string;
  title: string;
  slug: string;
  category: string;
  role: string;
  client: string | null;
  year: number;
  summary: string;
  description: string;
  contentMarkdown: string;
  demoUrl: string | null;
  repoUrl: string | null;
  coverImageId: string | null;
  ogImageId: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  tags: string[];
  cover: ImagenActual;
  og: ImagenActual;
  galeria: ImagenDeGaleria[];
} | null;

function valoresIniciales(proyecto: ProyectoEditable): Entrada {
  return {
    title: proyecto?.title ?? '',
    slug: proyecto?.slug ?? '',
    category: proyecto?.category ?? '',
    role: proyecto?.role ?? '',
    client: proyecto?.client ?? '',
    year: proyecto?.year ?? new Date().getFullYear(),
    summary: proyecto?.summary ?? '',
    description: proyecto?.description ?? '',
    contentMarkdown: proyecto?.contentMarkdown ?? '',
    demoUrl: proyecto?.demoUrl ?? '',
    repoUrl: proyecto?.repoUrl ?? '',
    coverImageId: proyecto?.coverImageId ?? '',
    ogImageId: proyecto?.ogImageId ?? '',
    seoTitle: proyecto?.seoTitle ?? '',
    seoDescription: proyecto?.seoDescription ?? '',
    isFeatured: proyecto?.isFeatured ?? false,
    isPublished: proyecto?.isPublished ?? false,
    images: aValorDelEsquema(proyecto?.galeria ?? []),
    tags: proyecto?.tags ?? [],
  };
}

/** La galería del formulario, en la forma exacta que espera `projectSchema`. */
function aValorDelEsquema(galeria: ImagenDeGaleria[]): Entrada['images'] {
  return galeria.map((imagen) => ({
    mediaId: imagen.mediaId,
    altOverride: imagen.altOverride,
    caption: imagen.caption,
    isVisible: imagen.isVisible,
  }));
}

export function ProjectForm({
  proyecto,
  biblioteca = [],
}: {
  proyecto: ProyectoEditable;
  /** Imágenes ya subidas, para reutilizarlas en la galería sin volver a cargarlas. */
  biblioteca?: MedioDeBiblioteca[];
}) {
  const router = useRouter();
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();
  const [portada, setPortada] = useState<ImagenActual>(proyecto?.cover ?? null);
  const [og, setOg] = useState<ImagenActual>(proyecto?.og ?? null);
  const [galeria, setGaleria] = useState<ImagenDeGaleria[]>(proyecto?.galeria ?? []);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(projectSchema),
    defaultValues: valoresIniciales(proyecto),
  });

  const tagsIniciales = getValues('tags') ?? [];

  /** Se envia el valor crudo: el servidor revalida con el mismo esquema Zod. */
  async function enviar() {
    const valores = getValues();
    const asignarError = (campo: string, mensaje: string) =>
      setError(campo as Path<Entrada>, { type: 'server', message: mensaje });

    if (proyecto) {
      await ejecutar(() => actualizarProyecto(proyecto.id, valores), { asignarError });
      return;
    }

    await ejecutar(() => crearProyecto(valores), {
      asignarError,
      refrescar: false,
      alExito: (data) => router.push(`/admin/proyectos/${data.id}`),
    });
  }

  return (
    <form
      // El segundo argumento es la red que faltaba (QA-012): cuando la
      // validación del cliente corta el envío, alguien tiene que decirlo.
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-6"
      noValidate
    >
      <Fieldset titulo="Identidad">
        <CampoTexto
          id="title"
          etiqueta="Título"
          required
          error={errors.title}
          {...register('title')}
        />
        <CampoTexto
          id="slug"
          etiqueta="URL (slug)"
          ayuda="Solo minúsculas, números y guiones. Cambiarlo cambia el enlace público."
          required
          error={errors.slug}
          {...register('slug')}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <CampoTexto
            id="category"
            etiqueta="Categoría"
            required
            error={errors.category}
            {...register('category')}
          />
          <CampoTexto
            id="year"
            etiqueta="Año"
            type="number"
            required
            error={errors.year}
            {...register('year')}
          />
        </div>
        <CampoTexto
          id="role"
          etiqueta="Tu rol"
          required
          error={errors.role}
          {...register('role')}
        />
        <CampoTexto
          id="client"
          etiqueta="Cliente o contexto (opcional)"
          error={errors.client}
          {...register('client')}
        />
      </Fieldset>

      <Fieldset titulo="Textos">
        <CampoArea
          id="summary"
          etiqueta="Resumen de la tarjeta"
          rows={3}
          required
          error={errors.summary}
          {...register('summary')}
        />
        <CampoArea
          id="description"
          etiqueta="Descripción del detalle"
          rows={4}
          required
          error={errors.description}
          {...register('description')}
        />
        <CampoArea
          id="contentMarkdown"
          etiqueta="Contenido extenso (Markdown)"
          ayuda="Se renderiza sanitizado en la página de detalle."
          rows={12}
          error={errors.contentMarkdown}
          {...register('contentMarkdown')}
        />
      </Fieldset>

      <Fieldset titulo="Enlaces">
        <CampoTexto
          id="demoUrl"
          etiqueta="Demo (opcional)"
          error={errors.demoUrl}
          {...register('demoUrl')}
        />
        <CampoTexto
          id="repoUrl"
          etiqueta="Repositorio (opcional)"
          error={errors.repoUrl}
          {...register('repoUrl')}
        />
      </Fieldset>

      <Fieldset
        titulo="Tecnologías"
        descripcion="Una por línea. Se comparten con las experiencias."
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

      <Fieldset
        titulo="Imágenes"
        descripcion="Para publicar un proyecto hace falta una portada."
      >
        <SelectorDeImagen
          etiqueta="Portada"
          ayuda="Se usa en la tarjeta del listado y en la cabecera del detalle. Es obligatoria para publicar."
          folder="projects"
          imagenActual={portada}
          error={errors.coverImageId?.message ?? null}
          onCambio={(mediaId, nueva) => {
            setPortada(nueva);
            setValue('coverImageId', mediaId ?? '', { shouldDirty: true });
            // Elegir portada resuelve el error de "publicado sin portada": el
            // mensaje tiene que desaparecer en ese mismo instante.
            if (mediaId) clearErrors('coverImageId');
          }}
        />
        <input type="hidden" {...register('coverImageId')} />

        <SelectorDeImagen
          etiqueta="Imagen para compartir (og:image, opcional)"
          folder="seo"
          imagenActual={og}
          error={errors.ogImageId?.message ?? null}
          onCambio={(mediaId, nueva) => {
            setOg(nueva);
            setValue('ogImageId', mediaId ?? '', { shouldDirty: true });
            if (mediaId) clearErrors('ogImageId');
          }}
        />
        <input type="hidden" {...register('ogImageId')} />
      </Fieldset>

      <Fieldset
        titulo="Galería"
        descripcion="Capturas del proyecto para la página de detalle. Se muestran en este orden, con su texto alternativo y su pie de foto."
      >
        <GaleriaDeProyecto
          valor={galeria}
          biblioteca={biblioteca}
          onCambio={(nueva) => {
            setGaleria(nueva);
            setValue('images', aValorDelEsquema(nueva), { shouldDirty: true });
          }}
        />
      </Fieldset>

      <Fieldset titulo="SEO y publicación">
        <CampoTexto
          id="seoTitle"
          etiqueta="Título SEO (opcional)"
          error={errors.seoTitle}
          {...register('seoTitle')}
        />
        <CampoArea
          id="seoDescription"
          etiqueta="Descripción SEO (opcional)"
          rows={2}
          error={errors.seoDescription}
          {...register('seoDescription')}
        />
        <CampoCheckbox
          id="isFeatured"
          etiqueta="Destacado en la portada"
          {...register('isFeatured')}
        />
        <CampoCheckbox
          id="project-published"
          etiqueta="Publicado en el sitio"
          {...register('isPublished')}
        />
      </Fieldset>

      <div>
        <Boton type="submit" cargando={pendiente}>
          {proyecto ? 'Guardar cambios' : 'Crear proyecto'}
        </Boton>
      </div>
    </form>
  );
}
