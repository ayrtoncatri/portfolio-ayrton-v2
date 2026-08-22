import type { Metadata } from 'next';
import { ChromePublico } from '@/components/public/chrome-publico';
import { NoEncontrado } from '@/components/public/no-encontrado';

/**
 * 404 global: cualquier URL que no encaje con ninguna ruta.
 *
 * Next la renderiza con el layout RAÍZ, fuera del grupo `(public)`, así que la
 * cabecera y el pie se montan aquí explícitamente. De lo contrario una URL mal
 * escrita dejaría al visitante sin ninguna forma de navegar.
 */
export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: false },
};

export default function NoEncontradaGlobal() {
  return (
    <ChromePublico>
      <NoEncontrado />
    </ChromePublico>
  );
}
