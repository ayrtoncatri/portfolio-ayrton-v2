import type { ExperienciaPublica } from '@/server/queries/experience';
import { ListaDeEtiquetas, Pastilla } from './etiquetas';
import { Reveal } from './reveal';
import { RuneBullet } from './runas';

/**
 * Una entrada de la línea de tiempo de experiencia.
 *
 * La línea vertical y el nodo son puramente decorativos y no se anuncian: la
 * estructura real para un lector de pantalla es la lista `<ol>` del contenedor
 * y el `<h3>` con el cargo. Los logros son una `<ul>` de verdad, no párrafos
 * con guiones.
 *
 * `limiteDeLogros` existe para el resumen de la home, donde mostrar diez
 * bullets ahogaría el resto de la página. En `/experiencia` se muestran todos.
 */

type Props = {
  experiencia: ExperienciaPublica;
  limiteDeLogros?: number;
  /** Índice en la lista, solo para escalonar la animación. */
  indice?: number;
};

export function EntradaDeExperiencia({ experiencia, limiteDeLogros, indice = 0 }: Props) {
  const logros =
    typeof limiteDeLogros === 'number'
      ? experiencia.achievements.slice(0, limiteDeLogros)
      : experiencia.achievements;

  const ocultos = experiencia.achievements.length - logros.length;
  const etiquetas = experiencia.tags.map((relacion) => relacion.tag.name);

  return (
    <Reveal as="li" delay={Math.min(indice, 3) * 0.06} className="relative">
      <div className="grid gap-6 border-l border-edge pl-6 sm:pl-8 lg:grid-cols-[13rem_1fr] lg:gap-10">
        {/* Nodo de la línea de tiempo. Decorativo. */}
        <span
          aria-hidden="true"
          className="absolute top-2 -left-[4.5px] size-2 rotate-45 border border-ice bg-night"
        />

        <div className="flex flex-col gap-3 lg:pt-0.5">
          <p className="font-sans text-xs tracking-[0.16em] uppercase text-ice">
            {experiencia.periodLabel}
          </p>
          <p className="font-sans text-sm text-faint">{experiencia.location}</p>
          {experiencia.isCurrent ? <Pastilla tono="disponible">Actual</Pastilla> : null}
          {experiencia.employmentType ? (
            <p className="font-sans text-xs text-faint">{experiencia.employmentType}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-5 pb-14">
          <div className="flex flex-col gap-1.5">
            <h3 className="font-display text-h3 font-semibold text-parchment text-balance">
              {experiencia.role}
            </h3>
            <p className="font-sans text-sm font-medium tracking-wide text-ice-soft">
              {experiencia.companyUrl ? (
                <a
                  href={experiencia.companyUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline decoration-ice/30 underline-offset-4 transition-colors hover:decoration-ice"
                >
                  {experiencia.company}
                </a>
              ) : (
                experiencia.company
              )}
            </p>
          </div>

          <p className="max-w-[var(--measure)] leading-relaxed text-muted text-pretty">
            {experiencia.summary}
          </p>

          {logros.length > 0 ? (
            <ul
              aria-label={`Logros en ${experiencia.company}`}
              className="flex max-w-[var(--measure)] flex-col gap-3"
            >
              {logros.map((logro) => (
                <li
                  key={logro.id}
                  className="flex gap-3 text-sm leading-relaxed text-muted"
                >
                  <RuneBullet />
                  <span className="text-pretty">{logro.text}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {ocultos > 0 ? (
            <p className="font-sans text-xs text-faint">
              {ocultos === 1
                ? '1 logro más en la página de experiencia.'
                : `${ocultos} logros más en la página de experiencia.`}
            </p>
          ) : null}

          {etiquetas.length > 0 ? (
            <ListaDeEtiquetas
              etiquetas={etiquetas}
              titulo={`Tecnologías usadas en ${experiencia.company}`}
            />
          ) : null}
        </div>
      </div>
    </Reveal>
  );
}
