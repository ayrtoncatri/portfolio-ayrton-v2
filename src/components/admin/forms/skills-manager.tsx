'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { slugify } from '@/lib/schemas/common';
import { skillCategorySchema, skillSchema } from '@/lib/schemas/skill';
import {
  actualizarCategoriaDeSkills,
  actualizarSkill,
  crearCategoriaDeSkills,
  crearSkill,
  eliminarCategoriaDeSkills,
  eliminarSkill,
  reordenarCategoriasDeSkills,
  reordenarSkills,
} from '@/server/actions/skills';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoTexto, Fieldset } from '../campos';
import { ListaOrdenable } from '../lista-ordenable';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

/**
 * Gestor de Skills: categorias y habilidades (brief §5).
 *
 * Dos listas ordenables anidadas. El orden de las habilidades es propio de cada
 * categoria, asi que el endpoint de reordenamiento recibe tambien el id de la
 * categoria y el servidor filtra por el (docs/data-model.md §6, punto 2).
 */

export type SkillEnPanel = {
  id: string;
  name: string;
  level: number | null;
  iconKey: string | null;
  isPublished: boolean;
};

export type CategoriaEnPanel = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconKey: string | null;
  isPublished: boolean;
  skills: SkillEnPanel[];
};

type EntradaCategoria = z.input<typeof skillCategorySchema>;
type SalidaCategoria = z.output<typeof skillCategorySchema>;

function CategoriaForm({
  categoria,
  alTerminar,
}: {
  categoria: CategoriaEnPanel | null;
  alTerminar: () => void;
}) {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors },
  } = useForm<EntradaCategoria, unknown, SalidaCategoria>({
    resolver: zodResolver(skillCategorySchema),
    defaultValues: {
      name: categoria?.name ?? '',
      slug: categoria?.slug ?? '',
      description: categoria?.description ?? '',
      iconKey: categoria?.iconKey ?? '',
      isPublished: categoria?.isPublished ?? true,
    },
  });

  async function enviar() {
    const valores = getValues();
    const asignarError = (campo: string, mensaje: string) =>
      setError(campo as Path<EntradaCategoria>, { type: 'server', message: mensaje });

    const ok = categoria
      ? await ejecutar(() => actualizarCategoriaDeSkills(categoria.id, valores), {
          asignarError,
        })
      : await ejecutar(() => crearCategoriaDeSkills(valores), { asignarError });

    if (ok) alTerminar();
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-4"
      noValidate
    >
      <CampoTexto
        id={`categoria-nombre-${categoria?.id ?? 'nueva'}`}
        etiqueta="Nombre de la categoría"
        required
        error={errors.name}
        {...register('name', {
          // El slug se autocompleta desde el nombre mientras esté vacío.
          onChange: (evento: React.ChangeEvent<HTMLInputElement>) => {
            if (!getValues('slug')) {
              setValue('slug', slugify(evento.target.value));
            }
          },
        })}
      />
      <CampoTexto
        id={`categoria-slug-${categoria?.id ?? 'nueva'}`}
        etiqueta="Identificador (slug)"
        required
        error={errors.slug}
        {...register('slug')}
      />
      <CampoArea
        id={`categoria-descripcion-${categoria?.id ?? 'nueva'}`}
        etiqueta="Descripción (opcional)"
        rows={2}
        error={errors.description}
        {...register('description')}
      />
      <CampoCheckbox
        id={`categoria-publicada-${categoria?.id ?? 'nueva'}`}
        etiqueta="Visible en el sitio"
        {...register('isPublished')}
      />

      <div className="flex gap-2">
        <Boton type="submit" cargando={pendiente}>
          {categoria ? 'Guardar categoría' : 'Crear categoría'}
        </Boton>
        <Boton variante="secundario" onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}

type EntradaSkill = z.input<typeof skillSchema>;
type SalidaSkill = z.output<typeof skillSchema>;

function SkillForm({
  categoryId,
  skill,
  alTerminar,
}: {
  categoryId: string;
  skill: SkillEnPanel | null;
  alTerminar: () => void;
}) {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<EntradaSkill, unknown, SalidaSkill>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      categoryId,
      name: skill?.name ?? '',
      level: skill?.level ?? '',
      iconKey: skill?.iconKey ?? '',
      iconAssetId: '',
      isPublished: skill?.isPublished ?? true,
    },
  });

  async function enviar() {
    const valores = getValues();
    const asignarError = (campo: string, mensaje: string) =>
      setError(campo as Path<EntradaSkill>, { type: 'server', message: mensaje });

    const ok = skill
      ? await ejecutar(() => actualizarSkill(skill.id, valores), { asignarError })
      : await ejecutar(() => crearSkill(valores), { asignarError });

    if (ok) alTerminar();
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-3 rounded-md border border-edge bg-surface p-3"
      noValidate
    >
      <input type="hidden" {...register('categoryId')} />
      <CampoTexto
        id={`skill-nombre-${skill?.id ?? `nueva-${categoryId}`}`}
        etiqueta="Nombre"
        required
        error={errors.name}
        {...register('name')}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <CampoTexto
          id={`skill-nivel-${skill?.id ?? `nueva-${categoryId}`}`}
          etiqueta="Nivel (0-100, opcional)"
          type="number"
          min={0}
          max={100}
          error={errors.level}
          {...register('level')}
        />
        <CampoTexto
          id={`skill-icono-${skill?.id ?? `nueva-${categoryId}`}`}
          etiqueta="Clave de ícono (opcional)"
          ayuda="Por ejemplo: typescript, postgresql."
          error={errors.iconKey}
          {...register('iconKey')}
        />
      </div>
      <CampoCheckbox
        id={`skill-publicada-${skill?.id ?? `nueva-${categoryId}`}`}
        etiqueta="Visible en el sitio"
        {...register('isPublished')}
      />

      <div className="flex gap-2">
        {/* QA-013: el botón que ABRE este formulario ya se llama "Agregar
            habilidad". Dos controles con el mismo nombre accesible en la misma
            región son indistinguibles para un lector de pantalla, así que el
            de envío usa el verbo del resultado, igual que hace la categoría
            ("Nueva categoría" abre, "Crear categoría" envía). */}
        <Boton type="submit" cargando={pendiente}>
          {skill ? 'Guardar habilidad' : 'Crear habilidad'}
        </Boton>
        <Boton variante="secundario" onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}

function SkillsDeCategoria({ categoria }: { categoria: CategoriaEnPanel }) {
  const { pendiente, ejecutar } = useAccion();
  const [editando, setEditando] = useState<string | null>(null);
  const [creando, setCreando] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <ListaOrdenable
        vacio="Esta categoría todavía no tiene habilidades."
        guardarOrden={(ids) => reordenarSkills(categoria.id, { ids })}
        elementos={categoria.skills.map((skill) => ({
          id: skill.id,
          titulo: skill.name,
          detalle: skill.level === null ? 'Sin nivel' : `Nivel ${skill.level}`,
          despublicado: !skill.isPublished,
          acciones: (
            <div className="flex gap-1">
              <Boton
                variante="secundario"
                tamano="sm"
                onClick={() => setEditando(editando === skill.id ? null : skill.id)}
              >
                {editando === skill.id ? 'Cerrar' : 'Editar'}
              </Boton>
              <Boton
                variante="peligro"
                tamano="sm"
                cargando={pendiente}
                onClick={() => {
                  if (!window.confirm(`¿Eliminar la habilidad "${skill.name}"?`)) return;
                  void ejecutar(() => eliminarSkill(skill.id));
                }}
              >
                Eliminar
              </Boton>
            </div>
          ),
        }))}
      />

      {categoria.skills
        .filter((skill) => skill.id === editando)
        .map((skill) => (
          <SkillForm
            key={skill.id}
            categoryId={categoria.id}
            skill={skill}
            alTerminar={() => setEditando(null)}
          />
        ))}

      {creando ? (
        <SkillForm
          categoryId={categoria.id}
          skill={null}
          alTerminar={() => setCreando(false)}
        />
      ) : (
        <Boton variante="secundario" onClick={() => setCreando(true)}>
          Agregar habilidad
        </Boton>
      )}
    </div>
  );
}

export function SkillsManager({ categorias }: { categorias: CategoriaEnPanel[] }) {
  const { pendiente, ejecutar } = useAccion();
  const [editandoCategoria, setEditandoCategoria] = useState<string | null>(null);
  const [creandoCategoria, setCreandoCategoria] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm tracking-widest text-ice uppercase">
          Orden de las categorías
        </h2>

        <ListaOrdenable
          vacio="Todavía no hay categorías."
          guardarOrden={(ids) => reordenarCategoriasDeSkills({ ids })}
          elementos={categorias.map((categoria) => ({
            id: categoria.id,
            titulo: categoria.name,
            detalle: `${categoria.skills.length} habilidad(es)`,
            despublicado: !categoria.isPublished,
            acciones: (
              <div className="flex gap-1">
                <Boton
                  variante="secundario"
                  tamano="sm"
                  onClick={() =>
                    setEditandoCategoria(
                      editandoCategoria === categoria.id ? null : categoria.id
                    )
                  }
                >
                  {editandoCategoria === categoria.id ? 'Cerrar' : 'Editar'}
                </Boton>
                <Boton
                  variante="peligro"
                  tamano="sm"
                  cargando={pendiente}
                  onClick={() => {
                    if (!window.confirm(`¿Eliminar la categoría "${categoria.name}"?`))
                      return;
                    void ejecutar(() => eliminarCategoriaDeSkills(categoria.id));
                  }}
                >
                  Eliminar
                </Boton>
              </div>
            ),
          }))}
        />

        {categorias
          .filter((categoria) => categoria.id === editandoCategoria)
          .map((categoria) => (
            <Fieldset key={categoria.id} titulo={`Editar ${categoria.name}`}>
              <CategoriaForm
                categoria={categoria}
                alTerminar={() => setEditandoCategoria(null)}
              />
            </Fieldset>
          ))}

        {creandoCategoria ? (
          <Fieldset titulo="Nueva categoría">
            <CategoriaForm
              categoria={null}
              alTerminar={() => setCreandoCategoria(false)}
            />
          </Fieldset>
        ) : (
          <div>
            <Boton onClick={() => setCreandoCategoria(true)}>Nueva categoría</Boton>
          </div>
        )}
      </section>

      {categorias.map((categoria) => (
        <Fieldset
          key={categoria.id}
          titulo={categoria.name}
          descripcion="Orden y contenido de las habilidades de esta categoría."
        >
          <SkillsDeCategoria categoria={categoria} />
        </Fieldset>
      ))}
    </div>
  );
}
