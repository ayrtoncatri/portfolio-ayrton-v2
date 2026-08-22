import type { Metadata } from 'next';
import { PasswordForm } from '@/components/admin/forms/password-form';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mi cuenta',
  robots: { index: false, follow: false },
};

export default async function AdminCuentaPage() {
  const sesion = await getSession();

  return (
    <div className="flex max-w-md flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Mi cuenta</h1>
        <p className="text-sm text-parchment/60">
          Sesion iniciada como {sesion?.user?.email ?? 'desconocido'}.
        </p>
      </header>

      <PasswordForm />
    </div>
  );
}
