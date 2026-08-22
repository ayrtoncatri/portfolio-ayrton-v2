/**
 * Transformaciones de entrega para los medios alojados en Cloudinary.
 *
 * `next/image` ya redimensiona y sirve formatos modernos, pero para hacerlo
 * tiene que descargar antes el original. Si ese original es un PNG de 2,2 MB
 * —el caso del fondo del hero (QA-006)— el optimizador paga esa descarga en
 * cada arranque en frío y el LCP se dispara.
 *
 * Insertando transformaciones en la propia URL de Cloudinary, el original que
 * viaja hasta el optimizador ya llega convertido y acotado. `f_auto` negocia
 * AVIF o WebP, `q_auto` ajusta la calidad al contenido, y `w_` acota el ancho.
 *
 * Es seguro sobre URLs que no son de Cloudinary: se devuelven intactas.
 */

/** Ancho máximo del original que se le pide a Cloudinary, en píxeles. */
const ANCHO_POR_DEFECTO = 1920;

/** Reconoce una URL de entrega de Cloudinary y captura sus dos mitades. */
const ENTREGA_CLOUDINARY =
  /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

/**
 * Devuelve la URL con transformaciones de entrega si es de Cloudinary.
 *
 * @param url URL original almacenada en `MediaAsset.url`.
 * @param ancho Ancho máximo deseado. Por defecto 1920.
 */
export function urlDeMedioOptimizada(
  url: string,
  ancho: number = ANCHO_POR_DEFECTO
): string {
  const coincidencia = ENTREGA_CLOUDINARY.exec(url);
  if (!coincidencia) return url;

  const [, base, resto] = coincidencia;

  // Si alguien ya dejó transformaciones puestas a mano, no las duplicamos:
  // Cloudinary aplicaría dos bloques encadenados y el resultado sería
  // impredecible.
  if (/(^|\/)(f_|q_|w_|c_|dpr_)/.test(resto)) return url;

  return `${base}f_auto,q_auto:good,w_${ancho}/${resto}`;
}
