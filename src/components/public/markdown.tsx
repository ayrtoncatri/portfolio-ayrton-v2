import { Fragment, type JSX, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Renderizador de Markdown a elementos de React.
 *
 * Por qué está escrito a mano en vez de instalar una librería:
 *
 * 1. **Seguridad por construcción.** Devuelve nodos de React, no una cadena de
 *    HTML. No existe `dangerouslySetInnerHTML` en ninguna parte, así que no hay
 *    superficie de XSS que sanitizar: el HTML crudo del origen se muestra como
 *    texto literal, nunca se interpreta.
 * 2. **Peso.** Corre solo en el servidor (es un Server Component sin estado) y
 *    no añade una sola dependencia al árbol.
 * 3. **Alcance cerrado.** El brief autoriza markdown explícitamente (§5) y el
 *    contenido real usa un subconjunto pequeño: encabezados, listas, énfasis,
 *    código en línea, enlaces, citas y separadores. Es exactamente lo que
 *    soporta esta implementación, ni más ni menos.
 *
 * Lo que NO soporta, dicho sin adornos: tablas, imágenes, HTML embebido y
 * bloques de código con vallas. Si el dueño los necesita, hay que ampliarlo.
 */

type Props = {
  contenido: string;
  /**
   * Nivel del encabezado más alto que puede emitir. `##` del markdown se mapea
   * a este nivel. Mantiene la jerarquía correcta según dónde se incruste.
   */
  nivelBase?: 2 | 3 | 4;
  className?: string;
};

const RE_ENLACE = /\[([^\]]+)\]\(([^)\s]+)\)/;
const RE_NEGRITA = /\*\*([^*]+)\*\*/;
const RE_CODIGO = /`([^`]+)`/;
const RE_CURSIVA = /(?<![*\w])[*_]([^*_\n]+)[*_](?![*\w])/;

/** Convierte el énfasis en línea de un fragmento de texto en nodos de React. */
function inline(texto: string, clave: string): ReactNode {
  // Orden deliberado: primero código (su contenido es literal), luego enlaces,
  // negrita y por último cursiva, que es el patrón más ambiguo.
  const reglas: {
    re: RegExp;
    envolver: (captura: string, extra: string | undefined, k: string) => ReactNode;
  }[] = [
    {
      re: RE_CODIGO,
      envolver: (c, _extra, k) => (
        <code
          key={k}
          className="rounded-xs bg-raised px-1.5 py-0.5 font-mono text-[0.9em] text-ice-soft"
        >
          {c}
        </code>
      ),
    },
    {
      re: RE_ENLACE,
      envolver: (c, url, k) => {
        const destino = url ?? '#';
        const externo = /^https?:\/\//i.test(destino);
        return (
          <a
            key={k}
            href={destino}
            className="text-ice-bright underline decoration-ice/40 underline-offset-4 transition-colors hover:decoration-ice-bright"
            {...(externo ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
          >
            {c}
          </a>
        );
      },
    },
    {
      re: RE_NEGRITA,
      envolver: (c, _extra, k) => (
        <strong key={k} className="font-semibold text-parchment">
          {c}
        </strong>
      ),
    },
    {
      re: RE_CURSIVA,
      envolver: (c, _extra, k) => (
        <em key={k} className="italic">
          {c}
        </em>
      ),
    },
  ];

  for (const { re, envolver } of reglas) {
    const coincidencia = re.exec(texto);
    if (!coincidencia || coincidencia.index === undefined) continue;

    const antes = texto.slice(0, coincidencia.index);
    const despues = texto.slice(coincidencia.index + coincidencia[0].length);

    return (
      <Fragment key={clave}>
        {antes ? inline(antes, `${clave}-a`) : null}
        {envolver(coincidencia[1] ?? '', coincidencia[2], `${clave}-m`)}
        {despues ? inline(despues, `${clave}-d`) : null}
      </Fragment>
    );
  }

  return texto;
}

type Bloque =
  | { tipo: 'encabezado'; nivel: number; texto: string }
  | { tipo: 'parrafo'; lineas: string[] }
  | { tipo: 'lista'; ordenada: boolean; items: string[] }
  | { tipo: 'cita'; lineas: string[] }
  | { tipo: 'regla' };

/** Agrupa las líneas del markdown en bloques antes de renderizar. */
function aBloques(contenido: string): Bloque[] {
  const lineas = contenido.replace(/\r\n/g, '\n').split('\n');
  const bloques: Bloque[] = [];
  let actual: Bloque | null = null;

  const cerrar = () => {
    if (actual) bloques.push(actual);
    actual = null;
  };

  for (const linea of lineas) {
    const limpia = linea.trimEnd();

    if (limpia.trim() === '') {
      cerrar();
      continue;
    }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(limpia)) {
      cerrar();
      bloques.push({ tipo: 'regla' });
      continue;
    }

    const encabezado = /^(#{1,6})\s+(.*)$/.exec(limpia);
    if (encabezado) {
      cerrar();
      bloques.push({
        tipo: 'encabezado',
        nivel: (encabezado[1] ?? '#').length,
        texto: encabezado[2] ?? '',
      });
      continue;
    }

    const itemDesordenado = /^\s*[-*+]\s+(.*)$/.exec(limpia);
    if (itemDesordenado) {
      if (actual?.tipo !== 'lista' || actual.ordenada) {
        cerrar();
        actual = { tipo: 'lista', ordenada: false, items: [] };
      }
      actual.items.push(itemDesordenado[1] ?? '');
      continue;
    }

    const itemOrdenado = /^\s*\d+[.)]\s+(.*)$/.exec(limpia);
    if (itemOrdenado) {
      if (actual?.tipo !== 'lista' || !actual.ordenada) {
        cerrar();
        actual = { tipo: 'lista', ordenada: true, items: [] };
      }
      actual.items.push(itemOrdenado[1] ?? '');
      continue;
    }

    const cita = /^\s*>\s?(.*)$/.exec(limpia);
    if (cita) {
      if (actual?.tipo !== 'cita') {
        cerrar();
        actual = { tipo: 'cita', lineas: [] };
      }
      actual.lineas.push(cita[1] ?? '');
      continue;
    }

    if (actual?.tipo !== 'parrafo') {
      cerrar();
      actual = { tipo: 'parrafo', lineas: [] };
    }
    actual.lineas.push(limpia);
  }

  cerrar();
  return bloques;
}

const CLASES_ENCABEZADO: Record<number, string> = {
  2: 'mt-12 font-display text-h3 font-semibold text-parchment first:mt-0 sm:text-h2',
  3: 'mt-10 font-display text-h3 font-semibold text-parchment first:mt-0',
  4: 'mt-8 font-sans text-base font-semibold uppercase tracking-wide text-ice first:mt-0',
  5: 'mt-6 font-sans text-sm font-semibold uppercase tracking-wide text-ice first:mt-0',
  6: 'mt-6 font-sans text-sm font-semibold uppercase tracking-wide text-faint first:mt-0',
};

export function Markdown({ contenido, nivelBase = 2, className }: Props) {
  const bloques = aBloques(contenido ?? '');

  if (bloques.length === 0) return null;

  return (
    <div className={cn('flex flex-col text-lead text-muted', className)}>
      {bloques.map((bloque, indice) => {
        const clave = `bloque-${indice}`;

        switch (bloque.tipo) {
          case 'encabezado': {
            // `##` del markdown pasa a ser `nivelBase`; el resto se desplaza en
            // bloque para no romper nunca el orden de encabezados de la página.
            const nivel = Math.min(6, Math.max(2, bloque.nivel + (nivelBase - 2)));
            const Etiqueta = `h${nivel}` as keyof JSX.IntrinsicElements;
            return (
              <Etiqueta key={clave} className={CLASES_ENCABEZADO[nivel]}>
                {inline(bloque.texto, clave)}
              </Etiqueta>
            );
          }

          case 'parrafo':
            return (
              <p key={clave} className="mt-5 first:mt-0 text-pretty">
                {inline(bloque.lineas.join(' '), clave)}
              </p>
            );

          case 'lista': {
            const Etiqueta = bloque.ordenada ? 'ol' : 'ul';
            return (
              <Etiqueta
                key={clave}
                className={cn(
                  'mt-5 flex flex-col gap-2.5 pl-5 first:mt-0',
                  bloque.ordenada ? 'list-decimal' : 'list-none'
                )}
              >
                {bloque.items.map((item, i) => (
                  <li key={`${clave}-${i}`} className="relative text-pretty">
                    {!bloque.ordenada ? (
                      <span
                        aria-hidden="true"
                        className="absolute -left-5 top-[0.7em] h-px w-3 bg-ice/60"
                      />
                    ) : null}
                    {inline(item, `${clave}-${i}`)}
                  </li>
                ))}
              </Etiqueta>
            );
          }

          case 'cita':
            return (
              <blockquote
                key={clave}
                className="mt-6 border-l-2 border-ice/50 pl-5 font-display text-lead italic text-parchment-dim first:mt-0"
              >
                {inline(bloque.lineas.join(' '), clave)}
              </blockquote>
            );

          case 'regla':
            return <hr key={clave} className="my-10 border-0 border-t border-hairline" />;
        }
      })}
    </div>
  );
}

/**
 * Versión de una sola línea para textos cortos que admiten `**negrita**`
 * (por ejemplo `ContactInfo.intro`). No genera bloques ni encabezados.
 */
export function InlineMarkdown({
  contenido,
  className,
}: {
  contenido: string;
  className?: string;
}) {
  if (!contenido) return null;
  return <span className={className}>{inline(contenido, 'inline')}</span>;
}
