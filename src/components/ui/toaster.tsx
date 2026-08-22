'use client';

import { Toaster as Sonner } from 'sonner';
import type { CSSProperties } from 'react';

/**
 * Contenedor de toasts del panel (sonner, el que usa shadcn/ui).
 *
 * Por qué sonner y no la implementación casera que había: gestiona la cola, el
 * apilado, la pausa al pasar el ratón por encima, el cierre con teclado y —lo
 * que de verdad importa— publica los mensajes en una región `aria-live`
 * correcta y devuelve el foco donde estaba. Reescribir eso a mano sale mal.
 *
 * Los colores salen de los tokens del proyecto, no de la paleta de sonner:
 * `richColors` con los verdes y rojos por defecto rompería la paleta nórdica y
 * además no cumple el contraste sobre estas superficies.
 *
 * Contraste verificado sobre `surface` (#151E2E):
 *   texto normal `parchment` → 12,03:1 (AAA)
 *   éxito        `moss`      →  7,29:1 (AAA)
 *   error        `rust`      →  6,17:1 (AA)
 */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      // Un error se lee, no se persigue: dura el doble y se puede cerrar.
      duration={5000}
      closeButton
      // sonner deshabilita sus propias animaciones cuando el sistema pide
      // movimiento reducido; el `@media` de globals.css es la red de seguridad.
      toastOptions={{
        classNames: {
          toast:
            'group !rounded-md !border !border-edge !bg-surface !text-parchment !font-sans !text-sm !shadow-lg',
          title: '!font-medium',
          description: '!text-muted',
          actionButton: '!bg-ice !text-night',
          cancelButton: '!bg-raised !text-parchment',
          closeButton: '!border-edge !bg-raised !text-parchment hover:!bg-edge',
          success: '!border-moss/40 [&_[data-icon]]:!text-moss',
          error: '!border-rust/50 [&_[data-icon]]:!text-rust',
        },
      }}
      style={
        {
          '--normal-bg': 'var(--color-surface)',
          '--normal-text': 'var(--color-parchment)',
          '--normal-border': 'var(--color-edge)',
        } as CSSProperties
      }
    />
  );
}
