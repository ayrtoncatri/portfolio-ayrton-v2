import type { ReactNode } from 'react';
import { ChromePublico } from '@/components/public/chrome-publico';

/**
 * Layout del sitio público. La cabecera y el pie viven en `ChromePublico`
 * porque la 404 global también los necesita y esa se renderiza fuera de este
 * grupo de rutas.
 */

// Red de seguridad temporal (ADR-001 §9.2). La invalidación real la dispara el
// panel por tags; esto solo acota el desfase si alguna vez se pierde una.
// Debe ser un literal: Next exige que los exports de configuración de segmento
// sean analizables estáticamente.
export const revalidate = 3600;

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <ChromePublico>{children}</ChromePublico>;
}
