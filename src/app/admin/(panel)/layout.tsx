import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BarraLateral, BarraSuperior } from '@/components/admin/barra-lateral';
import { ToastProvider } from '@/components/admin/toast';
import { getSession } from '@/lib/auth';

/**
 * Chrome del panel y SEGUNDA capa de defensa de la navegación.
 *
 * `src/proxy.ts` ya rebota a quien no tenga sesión, pero el proxy es
 * configuración: si alguien tocara su `matcher`, este layout sigue cerrando la
 * puerta. Y la tercera capa, la que de verdad importa, es `requireAdmin()`
 * dentro de cada Server Action.
 *
 * El lenguaje visual es de DASHBOARD, no el del sitio público (brief §1): misma
 * paleta de tokens, pero densidad alta, barra lateral persistente, radios de
 * 6 px y cero atmósfera. Aquí lo que manda es encontrar las cosas rápido.
 *
 * Todo /admin es dinámico y nunca se cachea (ADR-001 §9.2).
 */
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const sesion = await getSession();

  if (!sesion?.user?.id) {
    redirect('/admin/login');
  }

  const email = sesion.user.email ?? 'Sesión activa';

  return (
    <ToastProvider>
      {/* El salto al contenido también existe aquí: el panel tiene una barra
          lateral con once enlaces y tabular por todos ellos en cada carga es
          exactamente el problema que este enlace resuelve. */}
      <a href="#contenido-del-panel" className="sr-only-focusable">
        Saltar al contenido del panel
      </a>

      <div className="min-h-screen bg-night">
        <BarraLateral email={email} />

        <div className="flex min-h-screen flex-col lg:pl-64">
          <BarraSuperior email={email} />

          <main
            id="contenido-del-panel"
            className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
