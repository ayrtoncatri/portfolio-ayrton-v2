import type { Metadata } from 'next';
import { ContactForm } from '@/components/admin/forms/contact-form';
import { getContactoParaPanel } from '@/server/queries/contact';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contacto',
  robots: { index: false, follow: false },
};

export default async function AdminContactoPage() {
  const contacto = await getContactoParaPanel();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Contacto</h1>
        <p className="text-sm text-parchment/60">
          Correo, redes, mensaje de disponibilidad y formulario publico.
        </p>
      </header>

      <ContactForm contacto={contacto} />
    </div>
  );
}
