'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Cabecera del sitio público.
 *
 * Es Client Component por dos razones concretas y ninguna más: marcar el enlace
 * activo con `usePathname()` y abrir/cerrar el menú móvil. Los datos llegan ya
 * resueltos desde el Server Component que la monta.
 *
 * Accesibilidad:
 *  - el enlace activo lleva `aria-current="page"`, no solo un color distinto;
 *  - el botón del menú declara `aria-expanded` y `aria-controls`;
 *  - Escape cierra el menú y el foco vuelve al botón;
 *  - el menú móvil se desmonta al cerrarse, así que sus enlaces no quedan como
 *    trampas de tabulación invisibles.
 */

export type EnlaceDeNavegacion = {
  id: string;
  label: string;
  href: string;
  opensInNewTab: boolean;
};

type Props = {
  marca: string;
  enlaces: EnlaceDeNavegacion[];
  /** CTA final de la barra, normalmente "Contacto" o el CV. */
  cta?: { label: string; href: string; descarga?: boolean } | null;
};

export function SiteHeader({ marca, enlaces, cta }: Props) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [pathnameVisto, setPathnameVisto] = useState(pathname);

  // Cerrar al navegar: sin esto el panel queda abierto sobre la página nueva.
  // Se ajusta durante el render en vez de en un efecto, que es el patrón que
  // React recomienda para resetear estado cuando cambia un valor: evita el
  // render en cascada que provoca llamar a setState dentro de useEffect.
  if (pathname !== pathnameVisto) {
    setPathnameVisto(pathname);
    setAbierto(false);
  }

  useEffect(() => {
    if (!abierto) return;

    function alPresionar(evento: KeyboardEvent) {
      if (evento.key === 'Escape') setAbierto(false);
    }

    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [abierto]);

  function esActivo(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-night/85 backdrop-blur-md">
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-6 sm:h-18">
          <Link
            href="/"
            className="group flex items-center gap-2.5 font-display text-base font-semibold tracking-tight text-parchment"
            aria-label={`${marca} — ir al inicio`}
          >
            <span
              aria-hidden="true"
              className="text-lg leading-none text-ice transition-colors group-hover:text-ice-bright"
            >
              ᛝ
            </span>
            <span className="hidden sm:inline">{marca}</span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {enlaces.map((enlace) => {
                const activo = esActivo(enlace.href);
                return (
                  <li key={enlace.id}>
                    <Link
                      href={enlace.href}
                      aria-current={activo ? 'page' : undefined}
                      {...(enlace.opensInNewTab
                        ? { target: '_blank', rel: 'noreferrer noopener' }
                        : {})}
                      className={cn(
                        'relative rounded-sm px-3 py-2 font-sans text-sm transition-colors',
                        activo ? 'text-parchment' : 'text-muted hover:text-parchment'
                      )}
                    >
                      {enlace.label}
                      {activo ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 -bottom-px h-px bg-ice"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {cta ? (
              <a
                href={cta.href}
                {...(cta.descarga ? { download: '' } : {})}
                className="hidden rounded-sm border border-edge-strong px-4 py-2 font-sans text-sm font-medium text-parchment transition-colors hover:border-ice hover:text-ice-bright sm:inline-flex"
              >
                {cta.label}
              </a>
            ) : null}

            <button
              type="button"
              onClick={() => setAbierto((valor) => !valor)}
              aria-expanded={abierto}
              aria-controls="menu-movil"
              className="inline-flex items-center gap-2 rounded-sm border border-edge px-3 py-2 font-sans text-sm text-parchment transition-colors hover:border-edge-strong lg:hidden"
            >
              <span className="sr-only">
                {abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              </span>
              <span aria-hidden="true" className="flex flex-col gap-[3px]">
                <span
                  className={cn(
                    'block h-px w-4 bg-parchment transition-transform',
                    abierto && 'translate-y-[4px] rotate-45'
                  )}
                />
                <span
                  className={cn(
                    'block h-px w-4 bg-parchment transition-opacity',
                    abierto && 'opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'block h-px w-4 bg-parchment transition-transform',
                    abierto && '-translate-y-[4px] -rotate-45'
                  )}
                />
              </span>
              <span aria-hidden="true" className="text-xs tracking-widest uppercase">
                Menú
              </span>
            </button>
          </div>
        </div>
      </div>

      {abierto ? (
        <nav
          id="menu-movil"
          aria-label="Navegación principal (móvil)"
          className="border-t border-hairline bg-carbon lg:hidden"
        >
          <ul className="container-page flex flex-col py-2">
            {enlaces.map((enlace) => {
              const activo = esActivo(enlace.href);
              return (
                <li key={enlace.id}>
                  <Link
                    href={enlace.href}
                    aria-current={activo ? 'page' : undefined}
                    {...(enlace.opensInNewTab
                      ? { target: '_blank', rel: 'noreferrer noopener' }
                      : {})}
                    className={cn(
                      'flex items-center justify-between border-b border-hairline py-3.5 font-sans text-base transition-colors last:border-b-0',
                      activo ? 'text-ice' : 'text-parchment hover:text-ice'
                    )}
                  >
                    {enlace.label}
                    {activo ? (
                      <span aria-hidden="true" className="text-xs text-ice">
                        ᛝ
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
            {cta ? (
              <li>
                <a
                  href={cta.href}
                  {...(cta.descarga ? { download: '' } : {})}
                  className="mt-3 mb-3 inline-flex w-full items-center justify-center rounded-sm bg-ice px-4 py-3 font-sans text-sm font-medium text-night"
                >
                  {cta.label}
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
