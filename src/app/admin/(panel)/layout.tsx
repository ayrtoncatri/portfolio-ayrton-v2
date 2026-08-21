import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BotonDeSalida } from '@/components/admin/boton-de-salida';
import { ToastProvider } from '@/components/admin/toast';
import { getSession } from '@/lib/auth';

/**
 * Chrome del panel y SEGUNDA capa de defensa de la navegacion.
 *
 * `src/proxy.ts` ya rebota a quien no tenga sesion, pero el proxy es
 * configuracion: si alguien tocara su `matcher`, este layout sigue cerrando la
 * puerta. Y la tercera capa, la que de verdad importa, es `requireAdmin()`
 * dentro de cada Server Action.
 *
 * Todo /admin es dinamico y nunca se cachea (ADR-001 §9.2).
 */
export const dynamic = 'force-dynamic';

const SECCIONES = [
  { href: '/admin', texto: 'Inicio' },
  { href: '/admin/hero', texto: 'Hero' },
  { href: '/admin/sobre-mi', texto: 'Sobre Mí' },
  { href: '/admin/experiencia', texto: 'Experiencia' },
  { href: '/admin/proyectos', texto: 'Proyectos' },
  { href: '/admin/skills', texto: 'Skills' },
  { href: '/admin/contacto', texto: 'Contacto' },
  { href: '/admin/configuracion', texto: 'Configuración' },
  { href: '/admin/medios', texto: 'Medios' },
  { href: '/admin/mensajes', texto: 'Mensajes' },
  { href: '/admin/cuenta', texto: 'Mi cuenta' },
] as const;

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const sesion = await getSession();

  if (!sesion?.user?.id) {
    redirect('/admin/login');
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="border-b border-white/10 bg-carbon/60 p-4 lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <p className="mb-4 text-xs tracking-widest text-parchment/40 uppercase">
            Panel
          </p>

          <nav aria-label="Secciones del panel">
            <ul className="flex flex-wrap gap-1 lg:flex-col">
              {SECCIONES.map((seccion) => (
                <li key={seccion.href}>
                  <Link
                    href={seccion.href}
                    className="block rounded-md px-3 py-2 text-sm text-parchment/80 hover:bg-white/10 hover:text-parchment"
                  >
                    {seccion.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-4">
            <p className="text-xs text-parchment/50">{sesion.user.email}</p>
            <Link
              href="/"
              className="text-xs text-ice underline underline-offset-2"
              target="_blank"
              rel="noreferrer"
            >
              Ver el sitio público
            </Link>
            <BotonDeSalida />
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-6">{children}</main>
      </div>
    </ToastProvider>
  );
}
