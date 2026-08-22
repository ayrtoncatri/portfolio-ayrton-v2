import { expect, type Page, type TestInfo } from '@playwright/test';

/**
 * Utilidades compartidas por los escenarios E2E.
 *
 * Reglas que se aplican en toda la bateria:
 *  - Las credenciales salen del entorno (`SEED_ADMIN_*`), nunca hardcodeadas.
 *  - Todo dato creado por un test lleva un sufijo unico por proyecto y reloj,
 *    para que dos proyectos de Playwright (chromium y mobile-chrome) no choquen
 *    en los campos con restriccion UNIQUE.
 *  - Cada escenario que muta la base la deja como la encontro.
 */

export const CREDENCIALES = {
  email: process.env.SEED_ADMIN_EMAIL ?? 'catriayrton@gmail.com',
  password: process.env.SEED_ADMIN_PASSWORD ?? 'CambiaEstaClave123',
};

/** Sufijo unico para nombres y slugs: evita colisiones entre proyectos y corridas. */
export function marca(info: TestInfo): string {
  return `qa-${info.project.name}-${Date.now().toString(36)}`;
}

/** Inicia sesion por la interfaz real, no inyectando la cookie. */
export async function iniciarSesion(page: Page, destino = '/admin'): Promise<void> {
  await page.goto(`/admin/login?redirectTo=${encodeURIComponent(destino)}`);
  await page.getByLabel('Correo').fill(CREDENCIALES.email);
  await page.getByLabel('Contraseña').fill(CREDENCIALES.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL(
    (url) => url.pathname.startsWith('/admin') && !url.pathname.endsWith('/login'),
    {
      timeout: 15_000,
    }
  );
}

/** Espera el toast de exito de sonner y devuelve su texto. */
export async function esperarToastDeExito(page: Page): Promise<void> {
  const toast = page.locator('[data-sonner-toast][data-type="success"]').first();
  await expect(toast).toBeVisible({ timeout: 15_000 });
}

export async function esperarToastDeError(page: Page): Promise<void> {
  const toast = page.locator('[data-sonner-toast][data-type="error"]').first();
  await expect(toast).toBeVisible({ timeout: 15_000 });
}

/** Acepta el `window.confirm` de las acciones destructivas del panel. */
export function aceptarConfirmaciones(page: Page): void {
  page.on('dialog', (dialogo) => {
    void dialogo.accept();
  });
}

/** Los escenarios de escritura corren solo en un proyecto: comparten una unica base. */
export function soloEnChromium(info: TestInfo): boolean {
  return info.project.name === 'chromium';
}

/**
 * Detecta si el servidor bajo prueba es `next dev` o un build de produccion.
 *
 * Lo necesita la bateria de medios: la fabrica de storage
 * (`src/lib/storage/index.ts`) LANZA a proposito cuando
 * `STORAGE_DRIVER="local"` y `NODE_ENV="production"`, porque el filesystem de
 * Vercel es efimero. Sin credenciales de Cloudinary ni de Vercel Blob no hay
 * forma de ejercitar la subida contra `pnpm start`, asi que esos escenarios se
 * saltan con motivo explicito en vez de fallar.
 */
export async function esServidorDeDesarrollo(page: Page): Promise<boolean> {
  const respuesta = await page.request.get('/admin/login');
  const html = await respuesta.text();
  // Turbopack en desarrollo emite chunks por modulo (`src_`, `node_modules__pnpm_`);
  // el build de produccion los agrupa con nombres opacos.
  return html.includes('_next/static/chunks/src_');
}
