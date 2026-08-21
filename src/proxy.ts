import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

/**
 * Guardia de `/admin` — primera de las dos capas de defensa (ADR-001, R-8).
 *
 * En Next 16 `middleware.ts` pasa a llamarse `proxy.ts` y corre en runtime Node,
 * asi que puede usar `auth()` directamente.
 *
 * ATENCION: esta capa protege la NAVEGACION, no la invocacion de Server Actions.
 * Por eso cada accion que muta datos llama `requireAdmin()` como primera linea,
 * sin excepcion. Nunca se confia solo en este archivo.
 */
export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const esRutaAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  if (!esRutaAdmin) {
    return NextResponse.next();
  }

  const esLogin = pathname === '/admin/login';
  const sesion = await auth();
  const tieneSesion = Boolean(sesion?.user?.id);

  if (!tieneSesion && !esLogin) {
    const destino = new URL('/admin/login', request.url);
    // Se conserva el destino original para volver alli despues del login.
    destino.searchParams.set('redirectTo', `${pathname}${search}`);
    return NextResponse.redirect(destino);
  }

  if (tieneSesion && esLogin) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  const respuesta = NextResponse.next();
  // El panel jamas debe servirse cacheado (ADR-001 §9.2).
  respuesta.headers.set('Cache-Control', 'no-store, must-revalidate');
  return respuesta;
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
