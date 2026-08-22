import { getSiteSettings } from '@/server/queries/site-settings';

// Red de seguridad temporal de 1 hora (ADR-001 §9.2). La invalidacion real la
// dispara el panel por tags; esto solo acota el desfase si alguna vez se pierde
// una. Debe ser un literal: Next exige que los exports de configuracion de
// segmento sean analizables estaticamente, no constantes importadas.
export const revalidate = 3600;

/**
 * Home provisional. `ui-designer` (Fase 3) construye el sitio publico real;
 * esta pagina existe para que el esqueleto arranque y para verificar de punta a
 * punta que la capa de datos responde.
 */
export default async function HomePage() {
  const settings = await getSiteSettings();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 p-8">
      <h1 className="text-3xl font-semibold">
        {settings?.siteName ?? 'Portfolio Ayrton Catri'}
      </h1>
      <p className="opacity-80">
        {settings?.defaultDescription ??
          'Base de datos sin sembrar. Ejecuta `pnpm db:seed`.'}
      </p>
      <p className="text-sm opacity-60">
        Backend operativo. El sitio publico se construye en la Fase 3.{' '}
        <a className="underline" href="/admin">
          Ir al panel
        </a>
        .
      </p>
    </main>
  );
}
