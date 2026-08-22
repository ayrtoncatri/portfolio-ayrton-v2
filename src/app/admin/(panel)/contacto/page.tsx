import type { Metadata } from 'next';
import { ContactForm } from '@/components/admin/forms/contact-form';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getContactoParaPanel } from '@/server/queries/contact';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contacto',
  robots: { index: false, follow: false },
};

export default async function AdminContactoPage() {
  const contacto = await getContactoParaPanel();

  return (
    <ContenedorDePagina>
      <CabeceraDePagina
        titulo="Contacto"
        descripcion="Correo, redes, mensaje de disponibilidad y formulario público."
      />
      <ContactForm contacto={contacto} />
    </ContenedorDePagina>
  );
}
