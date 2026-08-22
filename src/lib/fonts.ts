import { Fraunces, Inter } from 'next/font/google';

/**
 * Tipografía del sitio.
 *
 * Se cargan con `next/font` para que Next las autohospede, genere el
 * `@font-face` con `font-display: swap` y emita el `<link rel="preload">` del
 * subconjunto latino. Sin peticiones a fonts.googleapis.com en runtime, sin
 * FOUT de red y sin penalizar el LCP (PROJECT_BRIEF §7, Lighthouse ≥ 90).
 *
 * Ambas son fuentes VARIABLES: un solo archivo cubre todo el rango de pesos,
 * así que la escala tipográfica completa cuesta dos descargas, no ocho.
 */

/** Serif editorial para titulares. Tiene carácter sin caer en lo decorativo. */
export const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fraunces',
  // `opsz` la controla el navegador según el tamaño; `SOFT` y `WONK` se dejan en
  // su valor por defecto para que el titular sea editorial y no caprichoso.
  axes: ['SOFT', 'WONK', 'opsz'],
  weight: 'variable',
  style: ['normal', 'italic'],
});

/** Sans neutra para cuerpo, interfaz y panel. */
export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: 'variable',
});

/** Clase que activa ambas variables CSS. Va en `<html>`. */
export const FONT_VARIABLES = `${fraunces.variable} ${inter.variable}`;
