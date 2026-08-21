import type { Metadata } from 'next';
import { MessageList } from '@/components/admin/forms/message-list';
import { getMensajesDeContacto } from '@/server/queries/contact';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mensajes',
  robots: { index: false, follow: false },
};

export default async function AdminMensajesPage() {
  const mensajes = await getMensajesDeContacto();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Mensajes recibidos</h1>
        <p className="text-sm text-parchment/60">
          Bandeja de solo lectura. Los mensajes se guardan aunque falle el envio por
          correo, asi que aqui no se pierde ninguno.
        </p>
      </header>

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
    </div>
  );
}
