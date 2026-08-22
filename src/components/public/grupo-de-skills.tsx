import Image from 'next/image';
import type { CategoriaDeSkillsPublica } from '@/server/queries/skills';
import { Reveal } from './reveal';

/**
 * Una categoría de habilidades con su lista.
 *
 * El nivel se dibuja como una barra fina y apagada, nunca como una insignia ni
 * un porcentaje gigante: es un matiz, no una puntuación de videojuego (§1).
 *
 * Accesibilidad del indicador: la barra es `aria-hidden` y el dato viaja en un
 * texto `sr-only` (“Nivel 90 de 100”). Así no se depende del color ni del ancho
 * para transmitir la información, que es justo lo que exige WCAG 1.4.1.
 * Cuando `level` es `null` no se dibuja nada y tampoco se inventa un valor.
 */

type Props = {
  categoria: CategoriaDeSkillsPublica;
  indice?: number;
};

export function GrupoDeSkills({ categoria, indice = 0 }: Props) {
  const idTitulo = `skills-${categoria.slug}`;

  return (
    <Reveal
      as="article"
      delay={Math.min(indice, 3) * 0.06}
      className="flex h-full flex-col gap-6 border border-edge bg-surface p-6 sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <h3
          id={idTitulo}
          className="font-display text-h3 font-semibold text-parchment text-balance"
        >
          {categoria.name}
        </h3>
        {categoria.description ? (
          <p className="text-sm leading-relaxed text-faint text-pretty">
            {categoria.description}
          </p>
        ) : null}
      </div>

      {categoria.skills.length === 0 ? (
        <p className="text-sm text-faint">Sin habilidades cargadas en esta categoría.</p>
      ) : (
        <ul aria-labelledby={idTitulo} className="flex flex-col">
          {categoria.skills.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center gap-4 border-b border-hairline py-3 last:border-b-0"
            >
              {skill.iconAsset ? (
                <Image
                  src={skill.iconAsset.url}
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  className="size-5 shrink-0 object-contain"
                />
              ) : null}

              <span className="min-w-0 flex-1 font-sans text-sm text-parchment-dim">
                {skill.name}
              </span>

              {typeof skill.level === 'number' ? (
                <span className="flex shrink-0 items-center gap-3">
                  <span className="sr-only">Nivel {skill.level} de 100</span>
                  <span
                    aria-hidden="true"
                    className="block h-[3px] w-16 bg-raised sm:w-20"
                  >
                    <span
                      className="block h-full bg-ice/70"
                      style={{ width: `${Math.min(100, Math.max(0, skill.level))}%` }}
                    />
                  </span>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Reveal>
  );
}
