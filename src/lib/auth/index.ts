import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from '@/lib/db';
import { loginSchema } from '@/lib/schemas/admin-user';
import { verificarCredenciales, type UsuarioAutenticado } from './credentials';

/**
 * UNICO punto de contacto con `next-auth` en todo el proyecto (ADR-001, R-2).
 *
 * `next-auth` esta fijado en la version EXACTA `5.0.0-beta.32` porque sigue en
 * beta y publica cambios sin previo aviso. Ningun otro archivo lo importa: todos
 * consumen `getSession()`, `requireAdmin()`, `signIn()` y `signOut()` desde aqui.
 * Si algun dia hay que migrar a `better-auth`, el cambio toca solo este modulo.
 *
 * El provider Credentials obliga a estrategia de sesion JWT, por lo que NO
 * existen las tablas Account / Session / VerificationToken (docs/data-model.md §10.1).
 */

const DURACION_SESION_SEGUNDOS = 60 * 60 * 8; // 8 horas

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: 'jwt',
    maxAge: DURACION_SESION_SEGUNDOS,
  },
  pages: {
    signIn: '/admin/login',
    error: '/admin/login',
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Correo', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credenciales) {
        const parseado = loginSchema.safeParse(credenciales);
        if (!parseado.success) return null;

        const resultado = await verificarCredenciales(
          parseado.data.email,
          parseado.data.password
        );

        // `authorize` solo puede devolver el usuario o null: el mensaje concreto
        // (bloqueo, cuenta inactiva) lo produce la Server Action de login, que
        // llama a `verificarCredenciales` antes de delegar en `signIn`.
        if (!resultado.ok) return null;

        return {
          id: resultado.usuario.id,
          email: resultado.usuario.email,
          name: resultado.usuario.name,
          role: resultado.usuario.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role === 'EDITOR' ? 'EDITOR' : 'OWNER';
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === 'string' ? token.id : '';
        session.user.role = token.role === 'EDITOR' ? 'EDITOR' : 'OWNER';
      }
      return session;
    },
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-portfolio.session-token'
          : 'portfolio.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
});

/** Error de autorizacion. Las Server Actions lo traducen a `{ ok: false }`. */
export class ErrorNoAutorizado extends Error {
  constructor(mensaje = 'Tu sesión expiró. Vuelve a iniciar sesión.') {
    super(mensaje);
    this.name = 'ErrorNoAutorizado';
  }
}

/** Sesion actual, o `null`. No lanza. */
export async function getSession() {
  return auth();
}

/**
 * Guardia obligatoria de TODA Server Action que mute datos (ADR-001, R-8).
 *
 * No basta con confiar en `proxy.ts`: el proxy protege la navegacion, no la
 * invocacion directa de una accion. Ademas se revalida contra la base para que
 * desactivar o borrar un usuario corte sus sesiones vivas de inmediato, sin
 * esperar a que expire el JWT.
 */
export async function requireAdmin(): Promise<UsuarioAutenticado> {
  const sesion = await auth();
  const id = sesion?.user?.id;

  if (!id) {
    throw new ErrorNoAutorizado();
  }

  const usuario = await prisma.adminUser.findUnique({
    where: { id },
    // Seleccion explicita: `passwordHash` jamas sale de la base
    // (docs/data-model.md §10, punto 2).
    select: { id: true, email: true, name: true, role: true, isActive: true },
  });

  if (!usuario || !usuario.isActive) {
    throw new ErrorNoAutorizado('Tu cuenta ya no tiene acceso al panel.');
  }

  return {
    id: usuario.id,
    email: usuario.email,
    name: usuario.name,
    role: usuario.role,
  };
}

export type { UsuarioAutenticado };
export { verificarCredenciales };
