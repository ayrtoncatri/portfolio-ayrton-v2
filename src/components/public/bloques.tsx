import Image from 'next/image';
import type { AboutPublico } from '@/server/queries/about';
import type { ExperienciaPublica } from '@/server/queries/experience';
import type { ProyectoPublico } from '@/server/queries/projects';
import type { CategoriaDeSkillsPublica } from '@/server/queries/skills';
import { EntradaDeExperiencia } from './entrada-de-experiencia';
import { EstadoVacio } from './estado-vacio';
import { GrupoDeSkills } from './grupo-de-skills';
import { Markdown } from './markdown';
import { Reveal } from './reveal';
import { RuneBullet } from './runas';
import { TarjetaDeProyecto } from './tarjeta-de-proyecto';

/**
 * Bloques de contenido reutilizables entre la home y las páginas dedicadas.
 *
 * Existen para que "la lista de experiencias" se vea y se comporte igual en
 * `/` y en `/experiencia`, y para que un cambio de maquetado se haga una vez.
 * Ninguno decide su propio encabezado de sección: eso lo aporta quien los usa,
 * que es quien sabe en qué nivel de la jerarquía está.
 */

/* ───────────────────────────── Experiencia ──────────────────────────────── */

export function ListaDeExperiencias({
  experiencias,
  limiteDeLogros,
}: {
  experiencias: ExperienciaPublica[];
  limiteDeLogros?: number;
}) {
  if (experiencias.length === 0) {
    return (
      <EstadoVacio
        titulo="Todavía no hay experiencia publicada"
        descripcion="Las experiencias laborales aparecerán aquí en cuanto se publiquen desde el panel."
      />
    );
  }

  return (
    <ol className="flex flex-col">
      {experiencias.map((experiencia, indice) => (
        <EntradaDeExperiencia
          key={experiencia.id}
          experiencia={experiencia}
          limiteDeLogros={limiteDeLogros}
          indice={indice}
        />
      ))}
    </ol>
  );
}

/* ────────────────────────────── Proyectos ───────────────────────────────── */

export function RejillaDeProyectos({
  proyectos,
  /** `true` marca la primera portada como LCP. Solo en la vista principal. */
  primeraEsPrioritaria = false,
}: {
  proyectos: ProyectoPublico[];
  primeraEsPrioritaria?: boolean;
}) {
  if (proyectos.length === 0) {
    return (
      <EstadoVacio
        titulo="Todavía no hay proyectos publicados"
        descripcion="Los proyectos aparecerán aquí en cuanto se publiquen desde el panel."
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {proyectos.map((proyecto, indice) => (
        <Reveal
          as="li"
          key={proyecto.id}
          delay={Math.min(indice, 3) * 0.06}
          className="h-full"
        >
          <TarjetaDeProyecto
            proyecto={proyecto}
            prioridad={primeraEsPrioritaria && indice === 0}
          />
        </Reveal>
      ))}
    </ul>
  );
}

/* ──────────────────────────────── Skills ────────────────────────────────── */

export function RejillaDeSkills({
  categorias,
}: {
  categorias: CategoriaDeSkillsPublica[];
}) {
  if (categorias.length === 0) {
    return (
      <EstadoVacio
        titulo="Todavía no hay habilidades publicadas"
        descripcion="Las categorías de skills aparecerán aquí en cuanto se publiquen desde el panel."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {categorias.map((categoria, indice) => (
        <GrupoDeSkills key={categoria.id} categoria={categoria} indice={indice} />
      ))}
    </div>
  );
}

/* ─────────────────────────────── Sobre Mí ───────────────────────────────── */

export function RetratoSobreMi({
  foto,
  prioridad = false,
}: {
  foto: NonNullable<AboutPublico>['photo'];
  prioridad?: boolean;
}) {
  if (!foto) return null;

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden border border-edge bg-surface">
      <Image
        src={foto.url}
        alt={foto.alt ?? 'Retrato de Ayrton Catri'}
        fill
        sizes="(max-width: 1024px) 100vw, 420px"
        priority={prioridad}
        quality={75}
        className="object-cover"
        {...(foto.blurDataUrl
          ? { placeholder: 'blur' as const, blurDataURL: foto.blurDataUrl }
          : {})}
      />
    </div>
  );
}

export function DestacadosSobreMi({
  destacados,
}: {
  destacados: NonNullable<AboutPublico>['highlights'];
}) {
  if (destacados.length === 0) return null;

  return (
    <ul className="grid grid-cols-1 gap-px overflow-hidden border border-edge bg-edge sm:grid-cols-2">
      {destacados.map((destacado, indice) => (
        <Reveal
          as="li"
          key={destacado.id}
          delay={Math.min(indice, 3) * 0.05}
          className="flex flex-col gap-2 bg-surface p-6"
        >
          <h3 className="flex items-start gap-2.5 font-sans text-sm font-semibold tracking-wide text-ice-soft">
            <RuneBullet className="mt-[0.35em]" />
            {destacado.title}
          </h3>
          {destacado.description ? (
            <p className="text-sm leading-relaxed text-muted text-pretty">
              {destacado.description}
            </p>
          ) : null}
        </Reveal>
      ))}
    </ul>
  );
}

export function FormacionSobreMi({
  formacion,
}: {
  formacion: NonNullable<AboutPublico>['education'];
}) {
  if (formacion.length === 0) return null;

  return (
    <ul className="flex flex-col">
      {formacion.map((item) => {
        const periodo = [item.startYear, item.endYear].filter(Boolean).join(' – ');

        return (
          <li
            key={item.id}
            className="flex flex-col gap-2 border-b border-hairline py-5 last:border-b-0 sm:flex-row sm:gap-8"
          >
            <div className="sm:w-40 sm:shrink-0">
              <p className="font-sans text-xs tracking-[0.16em] uppercase text-ice">
                {periodo || '—'}
              </p>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-display text-base font-semibold text-parchment">
                {item.program}
              </p>
              <p className="font-sans text-sm text-muted">{item.institution}</p>
              {item.status ? (
                <p className="font-sans text-sm text-ice-soft">{item.status}</p>
              ) : null}
              {item.detail ? (
                <p className="text-sm leading-relaxed text-faint text-pretty">
                  {item.detail}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function IntroSobreMi({ about }: { about: NonNullable<AboutPublico> }) {
  return (
    <div className="flex flex-col gap-8">
      {about.subheading ? (
        <p className="font-sans text-sm font-medium tracking-[0.12em] uppercase text-ice-soft">
          {about.subheading}
        </p>
      ) : null}

      <Markdown contenido={about.introMarkdown} nivelBase={3} />

      {about.valuePropMarkdown ? (
        <div className="border-l-2 border-ice/40 pl-6">
          {about.valuePropTitle ? (
            <h3 className="mb-3 font-display text-h3 font-semibold text-parchment">
              {about.valuePropTitle}
            </h3>
          ) : null}
          <Markdown contenido={about.valuePropMarkdown} nivelBase={4} />
        </div>
      ) : null}
    </div>
  );
}
