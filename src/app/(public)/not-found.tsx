import type { Metadata } from 'next';
import { NoEncontrado } from '@/components/public/no-encontrado';

/**
 * 404 de las rutas del sitio público (por ejemplo un slug de proyecto que ya no
 * está publicado). La cabecera y el pie los aporta el layout del grupo.
 */
export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: false },
};

export default function NoEncontradaPublica() {
  return <NoEncontrado />;
}
