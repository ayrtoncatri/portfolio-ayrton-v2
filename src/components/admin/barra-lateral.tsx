'use client';

import { ExternalLink, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { BotonDeSalida } from './boton-de-salida';
import { GRUPOS, INICIO, seccionActiva, type SeccionDelPanel } from './navegacion';

/**
 * Navegación del panel.
 *
 * Dos presentaciones del MISMO árbol de enlaces:
 *  - barra lateral fija a partir de `lg` (escritorio y tablet apaisada);
 *  - panel deslizante en un diálogo modal por debajo, para móvil y tablet
 *    vertical, donde una columna de 16 rem se comería la mitad de la pantalla.
 *
 * Accesibilidad, en los dos casos:
 *  - el enlace de la sección actual lleva `aria-current="page"`, no solo un
 *    color distinto;
 *  - la lista es un `<nav>` con `aria-label`, y cada grupo tiene su encabezado
 *    asociado por `aria-labelledby`;
 *  - el diálogo de Radix aporta trampa de foco, cierre con Escape y devolución
 *    del foco al botón que lo abrió;
 *  - el panel móvil se cierra al navegar, y el estado se ajusta DURANTE el
 *    render (no en un efecto) como exige la regla `set-state-in-effect`.
 */

function esActiva(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function EnlaceDeSeccion({
  seccion,
  pathname,
  alNavegar,
}: {
  seccion: SeccionDelPanel;
  pathname: string;
  alNavegar?: () => void;
}) {
  // Inicio solo se marca en coincidencia exacta: si no, quedaría activo en todo
  // el panel, porque `/admin` es prefijo de cualquier otra ruta.
  const activa =
    seccion.href === INICIO.href
      ? pathname === INICIO.href
      : esActiva(pathname, seccion.href);

  const Icono = seccion.icono;

  return (
    <Link
      href={seccion.href}
      onClick={alNavegar}
      aria-current={activa ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 font-sans text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright',
        activa
          ? 'bg-ice/12 font-medium text-ice-bright'
          : 'text-muted hover:bg-raised hover:text-parchment'
      )}
    >
      <Icono
        aria-hidden="true"
        className={cn('size-4 shrink-0', activa ? 'text-ice-bright' : 'text-faint')}
      />
      <span className="truncate">{seccion.texto}</span>
    </Link>
  );
}

function ListaDeSecciones({
  pathname,
  alNavegar,
}: {
  pathname: string;
  alNavegar?: () => void;
}) {
  return (
    <nav aria-label="Secciones del panel" className="flex flex-1 flex-col gap-6">
      <ul className="flex flex-col gap-1">
        <li>
          <EnlaceDeSeccion seccion={INICIO} pathname={pathname} alNavegar={alNavegar} />
        </li>
      </ul>

      {GRUPOS.map((grupo) => {
        const idGrupo = `grupo-${grupo.titulo.toLowerCase()}`;

        return (
          <div key={grupo.titulo} className="flex flex-col gap-2">
            <h2
              id={idGrupo}
              className="px-3 font-sans text-[0.6875rem] font-semibold tracking-[0.14em] text-faint uppercase"
            >
              {grupo.titulo}
            </h2>
            <ul aria-labelledby={idGrupo} className="flex flex-col gap-1">
              {grupo.secciones.map((seccion) => (
                <li key={seccion.href}>
                  <EnlaceDeSeccion
                    seccion={seccion}
                    pathname={pathname}
                    alNavegar={alNavegar}
                  />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function Marca() {
  return (
    <Link
      href="/admin"
      className="flex items-center gap-2.5 rounded-md font-display text-base font-semibold text-parchment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
    >
      <span aria-hidden="true" className="text-lg leading-none text-ice">
        ᛝ
      </span>
      Panel
    </Link>
  );
}

function PieDeSesion({ email }: { email: string }) {
  return (
    <div className="flex flex-col gap-3 border-t border-hairline pt-4">
      <div className="flex flex-col gap-0.5 px-3">
        <span className="font-sans text-[0.6875rem] tracking-wide text-faint uppercase">
          Sesión
        </span>
        <span className="truncate font-sans text-xs text-parchment-dim" title={email}>
          {email}
        </span>
      </div>

      <Button asChild variant="ghost" size="sm" className="justify-start">
        <a href="/" target="_blank" rel="noreferrer">
          <ExternalLink aria-hidden="true" />
          Ver el sitio público
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
      </Button>

      <BotonDeSalida />
    </div>
  );
}

export function BarraLateral({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 overflow-y-auto border-r border-hairline bg-carbon px-4 py-5 lg:flex">
      <Marca />
      <ListaDeSecciones pathname={pathname} />
      <PieDeSesion email={email} />
    </aside>
  );
}

export function BarraSuperior({ email }: { email: string }) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [pathnameVisto, setPathnameVisto] = useState(pathname);

  // Cerrar al navegar. Se ajusta durante el render, que es el patrón que React
  // recomienda para resetear estado cuando cambia un valor: llamar a `setState`
  // dentro de un `useEffect` provocaría un render en cascada.
  if (pathname !== pathnameVisto) {
    setPathnameVisto(pathname);
    setAbierto(false);
  }

  const actual = seccionActiva(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-hairline bg-night/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogTrigger asChild>
          <Button variant="outline" size="icon" className="lg:hidden">
            <Menu aria-hidden="true" />
            <span className="sr-only">Abrir el menú del panel</span>
          </Button>
        </DialogTrigger>

        <DialogContent className="top-0 left-0 h-full max-w-[17rem] translate-x-0 translate-y-0 items-stretch overflow-y-auto rounded-none rounded-r-md border-y-0 border-l-0 bg-carbon p-5 data-[state=open]:animate-[overlay-in_150ms_ease-out]">
          <DialogTitle className="sr-only">Menú del panel</DialogTitle>
          <DialogDescription className="sr-only">
            Navegación entre las secciones de administración del portfolio.
          </DialogDescription>

          <div className="flex h-full flex-col gap-6">
            <Marca />
            <ListaDeSecciones pathname={pathname} alNavegar={() => setAbierto(false)} />
            <PieDeSesion email={email} />
          </div>
        </DialogContent>
      </Dialog>

      <p className="min-w-0 flex-1 truncate font-sans text-sm font-medium text-parchment">
        {actual?.texto ?? 'Panel'}
      </p>

      <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
        <a href="/" target="_blank" rel="noreferrer">
          <ExternalLink aria-hidden="true" />
          Ver el sitio
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
      </Button>
    </header>
  );
}
