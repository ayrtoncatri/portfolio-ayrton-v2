import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

/**
 * Controles de formulario del panel (shadcn/ui).
 *
 * El borde usa `edge-strong` (3,40:1 sobre `night`, 3,04:1 sobre `surface`),
 * que es el mínimo que exige WCAG 1.4.11 para que un componente de interfaz sea
 * identificable sin depender del color de relleno. El estado de error se marca
 * con `aria-invalid` y el selector `aria-[invalid=true]` pinta el borde: el
 * atributo es la fuente de verdad, no una clase suelta que se pueda olvidar.
 *
 * QA-018. Dos clases de esta cadena bajaban del umbral y se corrigieron con
 * ratios recalculados sobre los tokens exactos:
 *
 *  - `placeholder:text-faint/70` componía #697587 sobre `raised` → **3,33:1**,
 *    por debajo del 4,5:1 de WCAG 1.4.3. Ahora es `faint` puro → **5,32:1**.
 *  - `hover:border-edge-strong/80` componía #4D5B70 → **2,42:1** sobre
 *    `surface`: pasar el ratón EMPEORABA el borde respecto del reposo. Ahora
 *    `hover:border-faint` → **5,70:1** sobre `surface` y **5,32:1** sobre
 *    `raised`, así que el hover refuerza en vez de degradar.
 */

export const CLASES_DE_CONTROL =
  'w-full rounded-md border border-edge-strong bg-raised px-3 text-sm text-parchment transition-colors placeholder:text-faint hover:border-faint focus:border-ice focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ice-bright disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-rust aria-[invalid=true]:focus:border-rust';

export function Input({
  className,
  ...resto
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & { className?: string }) {
  return (
    <input
      data-slot="input"
      className={cn(
        CLASES_DE_CONTROL,
        'h-9 py-1',
        'file:mr-3 file:h-7 file:cursor-pointer file:rounded-sm file:border-0 file:bg-edge file:px-3 file:font-sans file:text-xs file:font-medium file:text-parchment',
        className
      )}
      {...resto}
    />
  );
}

export function Textarea({
  className,
  ...resto
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> & {
  className?: string;
}) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        CLASES_DE_CONTROL,
        'min-h-20 resize-y py-2 leading-relaxed',
        className
      )}
      {...resto}
    />
  );
}

/**
 * `<select>` NATIVO, no el de Radix.
 *
 * Es una decisión, no una omisión: en móvil y tablet —donde el brief exige que
 * el panel siga siendo usable— el selector nativo abre la rueda del sistema,
 * funciona con lector de pantalla sin una línea de JavaScript y no puede perder
 * el foco. Un combobox custom aquí sería peor en todo salvo en el pixel.
 *
 * Se conserva la flecha nativa (sin `appearance-none`): `color-scheme: dark`
 * del `:root` hace que el navegador la dibuje ya en tema oscuro.
 */
export function Select({
  className,
  ...resto
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & { className?: string }) {
  return (
    <select
      data-slot="select"
      className={cn(CLASES_DE_CONTROL, 'h-9 cursor-pointer py-1', className)}
      {...resto}
    />
  );
}
