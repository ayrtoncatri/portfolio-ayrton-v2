import type { ReactNode } from 'react';
import { getContacto } from '@/server/queries/contact';
import { getSiteSettings } from '@/server/queries/site-settings';
import type { EnlaceSocial } from './enlaces-sociales';
import { SiteFooter } from './site-footer';
import { SiteHeader, type EnlaceDeNavegacion } from './site-header';

/**
 * Cabecera + contenido + pie del sitio público.
 *
 * Vive en un componente y no dentro del layout porque hay DOS entradas al
 * sitio: el layout del grupo `(public)` y la página 404 global
 * (`src/app/not-found.tsx`), que Next renderiza con el layout RAÍZ y por tanto
 * fuera del grupo. Sin esto, una URL inexistente perdería la navegación.
 *
 * Todo lo que se ve aquí sale de la base (`SiteSettings.navLinks` y
 * `ContactInfo`), nunca de una constante: si el dueño renombra una sección
 * desde el panel, la navegación cambia sin redeploy (§5).
 */

/** Enlaces por defecto si la configuración todavía no tiene ninguno cargado. */
const NAVEGACION_DE_RESPALDO: EnlaceDeNavegacion[] = [
  { id: 'fallback-sobre-mi', label: 'Sobre Mí', href: '/sobre-mi', opensInNewTab: false },
  {
    id: 'fallback-experiencia',
    label: 'Experiencia',
    href: '/experiencia',
    opensInNewTab: false,
  },
  {
    id: 'fallback-proyectos',
    label: 'Proyectos',
    href: '/proyectos',
    opensInNewTab: false,
  },
  { id: 'fallback-skills', label: 'Skills', href: '/skills', opensInNewTab: false },
  { id: 'fallback-contacto', label: 'Contacto', href: '/contacto', opensInNewTab: false },
];

export async function ChromePublico({ children }: { children: ReactNode }) {
  const [settings, contacto] = await Promise.all([getSiteSettings(), getContacto()]);

  const enlaces: EnlaceDeNavegacion[] =
    settings && settings.navLinks.length > 0
      ? settings.navLinks.map((enlace) => ({
          id: enlace.id,
          label: enlace.label,
          href: enlace.href,
          opensInNewTab: enlace.opensInNewTab,
        }))
      : NAVEGACION_DE_RESPALDO;

  const marca = settings?.siteName.replace(/\s+Portfolio$/i, '') ?? 'Ayrton Catri';

  // El CTA de la barra solo aparece si hay un CV cargado de verdad: un botón
  // que devuelve 404 es peor que no tener botón.
  const cta = settings?.cvAsset
    ? { label: settings.cvLabel, href: '/api/cv', descarga: true }
    : null;

  const sociales: EnlaceSocial[] = (contacto?.socialLinks ?? []).map((enlace) => ({
    id: enlace.id,
    platform: enlace.platform,
    label: enlace.label,
    url: enlace.url,
    handle: enlace.handle,
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="sr-only-focusable">
        Saltar al contenido principal
      </a>

      <SiteHeader marca={marca} enlaces={enlaces} cta={cta} />

      <main id="contenido" className="flex-1">
        {children}
      </main>

      <SiteFooter
        marca={marca}
        enlaces={enlaces}
        email={contacto?.email ?? null}
        nota={contacto?.footerNote ?? null}
        sociales={sociales}
      />
    </div>
  );
}
