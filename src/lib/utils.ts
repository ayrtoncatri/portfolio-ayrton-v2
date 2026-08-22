import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Une clases de Tailwind resolviendo conflictos (la última gana).
 * Es el helper canónico de shadcn/ui y lo usan tanto el panel como el sitio.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
