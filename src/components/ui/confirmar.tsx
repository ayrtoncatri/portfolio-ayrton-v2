'use client';

import { useState, type ReactNode } from 'react';
import { Button } from './button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog';

/**
 * Confirmación de una acción destructiva.
 *
 * Sustituye a `window.confirm()` en todo el panel. Aporta tres cosas que el
 * diálogo del navegador no da:
 *  - dice EXACTAMENTE qué se va a perder (el texto lo escribe quien lo usa);
 *  - el botón de confirmar queda bloqueado mientras la acción está en curso,
 *    así que no se puede borrar dos veces por doble clic;
 *  - navegación por teclado real: Escape cancela, Tab circula dentro del
 *    diálogo y el foco vuelve al disparador al cerrarse.
 *
 * El diálogo NO se cierra solo al confirmar: espera a que la acción termine y
 * lo cierra en función del resultado, para que un fallo no desaparezca de la
 * pantalla junto con el diálogo.
 */
export function ConfirmarAccion({
  disparador,
  titulo,
  descripcion,
  textoDeConfirmacion = 'Eliminar',
  alConfirmar,
  pendiente = false,
}: {
  /** Botón que abre el diálogo. */
  disparador: ReactNode;
  titulo: string;
  descripcion: ReactNode;
  textoDeConfirmacion?: string;
  /** Devuelve `true` si la acción tuvo éxito, para cerrar el diálogo. */
  alConfirmar: () => Promise<boolean>;
  pendiente?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);

  async function confirmar() {
    const ok = await alConfirmar();
    if (ok) setAbierto(false);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      {disparador}

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descripcion}</DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={pendiente}>
              Cancelar
            </Button>
          </DialogClose>
          <Button variant="destructive" cargando={pendiente} onClick={confirmar}>
            {textoDeConfirmacion}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
