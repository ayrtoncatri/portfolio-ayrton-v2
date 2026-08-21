import Link from 'next/link';
import { IconosSociales, type EnlaceSocial } from './enlaces-sociales';
import type { EnlaceDeNavegacion } from './site-header';
import { RUNAS } from './runas';

/**
 * Pie del sitio. Server Component: no necesita estado ni interacción.
 *
 * El teléfono NUNCA llega hasta aquí. La consulta pública de contacto
 * (`src/server/queries/contact.ts`) lo excluye con un `select` explícito, así
 * que este componente ni siquiera puede filtrarlo por accidente.
 */

type Props = {
  marca: string;
  enlaces: EnlaceDeNavegacion[];
  email: string | null;
  nota: string | null;
  sociales: EnlaceSocial[];
};

export function SiteFooter({ marca, enlaces, email, nota, sociales }: Props) {
  const anio = new Date().getFullYear();

  return (
    <footer className="border-t border-hairline bg-carbon">
      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-lg font-semibold text-parchment"
            >
              <span aria-hidden="true" className="text-ice">
                {RUNAS.ingwaz}
              </span>
              {marca}
            </Link>

            {nota ? (
              <p className="max-w-sm text-sm leading-relaxed text-muted text-pretty">
                {nota}
              </p>
            ) : null}

            <IconosSociales enlaces={sociales} />
          </div>

          <nav aria-label="Navegación del pie">
            <h2 className="mb-4 font-sans text-eyebrow font-medium uppercase text-faint">
              Secciones
            </h2>
            <ul className="flex flex-col gap-2.5">
              {enlaces.map((enlace) => (
                <li key={enlace.id}>
                  <Link
                    href={enlace.href}
                    className="text-sm text-muted transition-colors hover:text-ice-bright"
                  >
                    {enlace.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-4 font-sans text-eyebrow font-medium uppercase text-faint">
              Contacto
            </h2>
            <ul className="flex flex-col gap-2.5">
              {email ? (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="font-mono text-sm break-all text-muted transition-colors hover:text-ice-bright"
                  >
                    {email}
                  </a>
                </li>
              ) : null}
              <li>
                <Link
                  href="/contacto"
                  className="text-sm text-muted transition-colors hover:text-ice-bright"
                >
                  Enviar un mensaje
                </Link>
              </li>
              <li>
                <a
                  href="/api/cv"
                  download=""
                  className="text-sm text-muted transition-colors hover:text-ice-bright"
                >
                  Descargar CV
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-sans text-xs text-faint">
            &copy; {anio} {marca}. Todos los derechos reservados.
          </p>
          <p className="font-sans text-xs text-faint">
            Construido con Next.js, TypeScript y PostgreSQL.
          </p>
        </div>
      </div>
    </footer>
  );
}
