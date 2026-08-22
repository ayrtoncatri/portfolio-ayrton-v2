import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ToastProvider } from '@/components/admin/toast';
import { LoginForm } from '@/components/admin/forms/login-form';
import { getSession } from '@/lib/auth';

/**
 * Acceso al panel. Es la UNICA ruta bajo /admin accesible sin sesion.
 *
 * La proteccion del resto vive en `src/proxy.ts` (navegacion) y en
 * `requireAdmin()` dentro de cada Server Action (mutacion). Aqui solo se hace
 * el rebote inverso: si ya hay sesion, no tiene sentido mostrar el formulario.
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

  return (
    <ToastProvider>
      <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Panel de administración</h1>
          <p className="text-sm text-parchment/60">
            Ingresa con la cuenta de administrador del portfolio.
          </p>
        </header>

        <LoginForm redirectTo={redirectTo} />
      </main>
    </ToastProvider>
  );
}
