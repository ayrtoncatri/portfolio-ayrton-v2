import Link from 'next/link';
import { EnlaceAccion } from './enlace-accion';
import { RUNAS } from './runas';

/**
 * Contenido de la página 404.
 *
 * Diseño coherente con el resto del sitio y sin dramatismo: un número grande en
 * serif, una explicación corta y salidas reales. Las rutas de la lista son
 * fijas a propósito —son las secciones estructurales del portfolio— y el enlace
 * de la cabecera y el pie sigue viniendo de la base de datos.
 *
 * El glifo rúnico es decorativo y no se anuncia; quien use lector de pantalla
 * escucha el `h1` con el mensaje, que es la información que importa.
 */

const SALIDAS = [
  { href: '/proyectos', texto: 'Proyectos' },
  { href: '/experiencia', texto: 'Experiencia' },
  { href: '/sobre-mi', texto: 'Sobre Mí' },
  { href: '/skills', texto: 'Skills' },
  { href: '/contacto', texto: 'Contacto' },
] as const;

export function NoEncontrado() {
  return (
    <section className="relative isolate flex min-h-[70vh] items-center overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6%] font-display text-[28rem] leading-none text-parchment/[0.03] select-none sm:text-[40rem]"
      >
        {RUNAS.thurisaz}
      </span>

      <div className="container-page relative py-24 sm:py-28">
        <div className="flex max-w-2xl flex-col gap-6">
          <p
            aria-hidden="true"
            className="font-display text-display leading-none font-semibold text-ice/25 select-none"
          >
            404
          </p>

          <h1 className="font-display text-h1 font-semibold text-parchment text-balance">
            Esta página no existe
          </h1>

          <p className="max-w-[var(--measure)] text-lead text-muted text-pretty">
            El enlace puede estar mal escrito, o el contenido que buscabas ya no está
            publicado. Desde aquí puedes volver al inicio o ir directo a una sección.
          </p>

          <div className="mt-2 flex flex-wrap gap-3">
            <EnlaceAccion href="/" tamano="lg">
              Volver al inicio
            </EnlaceAccion>
            <EnlaceAccion href="/contacto" variante="secundario" tamano="lg">
              Avisar de un enlace roto
            </EnlaceAccion>
          </div>

          <nav aria-label="Secciones del sitio" className="mt-8">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {SALIDAS.map((salida) => (
                <li key={salida.href}>
                  <Link
                    href={salida.href}
                    className="font-sans text-sm text-muted underline decoration-edge-strong underline-offset-4 transition-colors hover:text-ice-bright hover:decoration-ice"
                  >
                    {salida.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
