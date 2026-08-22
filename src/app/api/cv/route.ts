import { NextResponse } from 'next/server';
import { getCvAsset } from '@/server/queries/site-settings';

/**
 * Descarga del CV vigente.
 *
 * Redireccion dinamica al `MediaAsset` marcado como CV en la configuracion del
 * sitio (ADR-001 §10.1). Gracias a esta indireccion, reemplazar el PDF desde el
 * panel NO obliga a editar ningun enlace: el boton del hero siempre apunta a
 * `/api/cv`.
 */
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  const cv = await getCvAsset();

  if (!cv) {
    return NextResponse.json(
      {
        error:
          'Todavía no hay un CV cargado. Súbelo desde /admin/configuracion para activar la descarga.',
      },
      { status: 404 }
    );
  }

  // El asset puede vivir en el filesystem local (`/uploads/...`) o en un
  // proveedor externo (URL absoluta). `URL` con base resuelve ambos casos.
  const destino = cv.url.startsWith('http')
    ? cv.url
    : new URL(
        cv.url,
        process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
      ).toString();

  return NextResponse.redirect(destino, 307);
}
