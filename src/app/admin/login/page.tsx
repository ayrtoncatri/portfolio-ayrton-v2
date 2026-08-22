import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ToastProvider } from '@/components/admin/toast';
import { LoginForm } from '@/components/admin/forms/login-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeaderText,
} from '@/components/ui/card';
import { getSession } from '@/lib/auth';

/**
 * Acceso al panel. Es la UNICA ruta bajo /admin accesible sin sesion.
 *
 * La proteccion del resto vive en `src/proxy.ts` (navegacion) y en
 * `requireAdmin()` dentro de cada Server Action (mutacion). Aqui solo se hace
 * el rebote inverso: si ya hay sesion, no tiene sentido mostrar el formulario.
 *
 * Visualmente es la puerta del panel, no del sitio: misma paleta de tokens,
 * pero lenguaje de dashboard. La única concesión a la identidad nórdica es la
 * runa de la marca, que va `aria-hidden` porque es decoración, no contenido.
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Acceder al panel',
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const sesion = await getSession();
  const { redirectTo } = await searchParams;

  if (sesion?.user?.id) {
    redirect(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/admin');
  }

  const destinoLegible =
    redirectTo && redirectTo.startsWith('/admin/') ? redirectTo : null;

  return (
    <ToastProvider>
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-10 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="text-lg leading-none text-ice">
            ᛝ
          </span>
          <span className="font-display text-base font-semibold text-parchment">
            Ayrton Catri · Panel
          </span>
        </div>

        <Card>
          <CardHeader>
            <CardHeaderText>
              {/* El `h1` de la página es el título de la tarjeta: una sola
                  jerarquía, sin encabezados decorativos por encima. */}
              <h1 className="font-display text-lg font-semibold text-parchment">
                Acceder al panel
              </h1>
              <CardDescription>
                {destinoLegible
                  ? `Inicia sesión para continuar a ${destinoLegible}.`
                  : 'Ingresa con la cuenta de administrador del portfolio.'}
              </CardDescription>
            </CardHeaderText>
          </CardHeader>

          <CardContent>
            <LoginForm redirectTo={redirectTo} />
          </CardContent>
        </Card>

        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 rounded-sm font-sans text-xs text-ice-bright transition-colors hover:text-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Volver al sitio público
        </Link>
      </main>
    </ToastProvider>
  );
}
