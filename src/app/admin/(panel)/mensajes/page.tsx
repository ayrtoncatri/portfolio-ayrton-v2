import type { Metadata } from 'next';
import { MessageList } from '@/components/admin/forms/message-list';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { getMensajesDeContacto } from '@/server/queries/contact';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mensajes',
  robots: { index: false, follow: false },
};

export default async function AdminMensajesPage() {
  const mensajes = await getMensajesDeContacto();
  const sinLeer = mensajes.filter((mensaje) => !mensaje.isRead).length;

  const resumen =
    mensajes.length === 0
      ? 'Bandeja de solo lectura del formulario público.'
      : mensajes.length +
        ' en la bandeja, ' +
        sinLeer +
        ' sin leer. Los mensajes se guardan aunque falle el envío por correo, así que aquí no se pierde ninguno.';

  return (
    <ContenedorDePagina ancho="lista">
      <CabeceraDePagina titulo="Mensajes recibidos" descripcion={resumen} />

      <MessageList
        mensajes={mensajes.map((mensaje) => ({
          id: mensaje.id,
          name: mensaje.name,
          email: mensaje.email,
          subject: mensaje.subject,
          message: mensaje.message,
          sourcePath: mensaje.sourcePath,
          isRead: mensaje.isRead,
          wasEmailSent: mensaje.wasEmailSent,
          emailError: mensaje.emailError,
          createdAt: mensaje.createdAt.toISOString(),
        }))}
      />
    </ContenedorDePagina>
  );
}
