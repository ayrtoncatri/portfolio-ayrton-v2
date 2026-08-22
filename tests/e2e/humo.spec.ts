import { expect, test } from '@playwright/test';

/**
 * Escenarios de humo.
 *
 * Cubren lo minimo que exige el Definition of Done (§7) para dar por vivo el
 * arnes: la home carga y /admin esta protegido. La bateria completa (CRUD de
 * cada tipo de entidad) la escribe `qa-tester` en la Fase 3.
 *
 * Requieren Postgres arriba y la base sembrada.
 */

test('la home carga y muestra el contenido del sitio', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Ayrton Catri/i);
  await expect(page.locator('h1')).toBeVisible();
});

test('/admin redirige al login cuando no hay sesion', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByLabel('Correo')).toBeVisible();
  await expect(page.getByLabel('Contraseña')).toBeVisible();
});

test('/api/cv resuelve al PDF vigente', async ({ request }) => {
  const respuesta = await request.get('/api/cv');
  expect(respuesta.ok()).toBe(true);
  expect(respuesta.headers()['content-type']).toContain('pdf');
});
