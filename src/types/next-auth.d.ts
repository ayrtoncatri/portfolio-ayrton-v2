import 'next-auth';
import 'next-auth/jwt';

/**
 * Extension de tipos de Auth.js. Es el unico archivo, aparte de
 * `src/lib/auth/`, que menciona `next-auth`, y lo hace solo para tipos.
 */
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: 'OWNER' | 'EDITOR';
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    role?: 'OWNER' | 'EDITOR';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'OWNER' | 'EDITOR';
  }
}
