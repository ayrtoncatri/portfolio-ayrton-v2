import path from 'node:path';
import { defineConfig } from 'vitest/config';

/**
 * Configuracion de tests unitarios (DoD §7).
 *
 * Los tests los escribe `qa-tester` en la Fase 3; aqui queda la infraestructura
 * lista: alias `@/`, entorno Node y exclusion explicita de los E2E, que corren
 * con Playwright y no con Vitest.
 */
export default defineConfig({
  resolve: {
    // Mismo alias que `tsconfig.json`, definido a mano para no sumar una
    // dependencia mas solo para leer los paths.
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/unit/**/*.{test,spec}.{ts,tsx}', 'src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules/**', '.next/**', 'tests/e2e/**', 'src/generated/**'],
    reporters: ['default'],
    // `qa-tester` escribe la bateria real en la Fase 3. Mientras tanto, `pnpm test`
    // no debe fallar solo porque todavia no hay escenarios suyos.
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage',
      include: ['src/lib/**', 'src/server/**'],
      exclude: ['src/generated/**'],
    },
  },
});
