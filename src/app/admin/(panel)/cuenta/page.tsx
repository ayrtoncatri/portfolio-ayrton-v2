import type { Metadata } from 'next';
import { PasswordForm } from '@/components/admin/forms/password-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mi cuenta',
  robots: { index: false, follow: false },
};

export default async function AdminCuentaPage() {
  const sesion = await getSession();
  const email = sesion?.user?.email ?? 'desconocido';

  return (
    <ContenedorDePagina className="max-w-xl">
      <CabeceraDePagina
        titulo="Mi cuenta"
        descripcion={'Sesión iniciada como ' + email + '.'}
      />
      <PasswordForm />
    </ContenedorDePagina>
  );
}
