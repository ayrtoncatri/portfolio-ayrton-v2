import { handlers } from '@/lib/auth';

/**
 * Endpoints de Auth.js. Los handlers vienen del unico modulo que toca
 * `next-auth` (`src/lib/auth`), segun la mitigacion R-2 del ADR.
 */
export const { GET, POST } = handlers;
