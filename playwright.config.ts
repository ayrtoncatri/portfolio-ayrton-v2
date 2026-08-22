import { defineConfig, devices } from '@playwright/test';

/**
 * Configuracion de tests end to end (DoD §7).
 *
 * Los escenarios los escribe `qa-tester` en la Fase 3. Aqui queda listo el
 * arnes: servidor de desarrollo levantado automaticamente, baseURL configurable
 * y trazas cuando algo falla.
 *
 * Requisitos antes de `pnpm test:e2e`:
 *   1. `pnpm exec playwright install` (una sola vez, descarga los navegadores).
 *   2. Postgres arriba (`docker compose up -d`) y base sembrada (`pnpm db:seed`),
 *      porque los E2E leen contenido real.
 */

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  // En CI un `test.only` olvidado debe romper el build, no colarse.
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { outputFolder: 'playwright-report', open: 'never' }]]
    : [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'es-CL',
    timezoneId: 'America/Santiago',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'pnpm dev',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
