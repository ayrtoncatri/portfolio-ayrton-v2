import type { SiteSettingsWithMedia } from '@/server/queries/site-settings';

/**
 * Etiqueta visible de una ruta del sitio.
 *
 * El dueño puede renombrar cualquier sección desde el panel (`SiteSettings.navLinks`),
 * así que el título de una página interior se lee de ahí antes que de una constante.
 * `respaldo` solo entra en juego si esa sección no está en la navegación.
 */
export function etiquetaDeRuta(
  settings: SiteSettingsWithMedia,
  href: string,
  respaldo: string
): string {
  const enlace = settings?.navLinks.find((navegacion) => navegacion.href === href);
  return enlace?.label ?? respaldo;
}
