import { expect, test } from '@playwright/test';
import { CREDENCIALES, iniciarSesion } from './soporte';

/**
 * Acceso al panel (Definition of Done §7: "login admin" y acceso denegado).
 *
 * Solo lectura sobre la base salvo por `lastLoginAt` y `failedLoginCount`, que
 * el propio flujo de autenticacion actualiza y reinicia al siguiente login
 * correcto.
 */

const RUTAS_PROTEGIDAS = [
  '/admin',
  '/admin/hero',
  '/admin/sobre-mi',
  '/admin/experiencia',
  '/admin/experiencia/nueva',
  '/admin/proyectos',
  '/admin/proyectos/nuevo',
  '/admin/skills',
  '/admin/contacto',
  '/admin/configuracion',
  '/admin/medios',
  '/admin/mensajes',
  '/admin/cuenta',
];

test.describe('sin sesion', () => {
  for (const ruta of RUTAS_PROTEGIDAS) {
    test(`${ruta} redirige al login y no filtra contenido`, async ({ page }) => {
      await page.goto(ruta);

      await expect(page).toHaveURL(/\/admin\/login/);
      // El destino original se conserva para volver despues del login.
      expect(page.url()).toContain('redirectTo=');
      await expect(page.getByLabel('Correo')).toBeVisible();

      // Ni rastro del armazon del panel en el HTML entregado.
      await expect(page.getByRole('link', { name: 'Cerrar sesión' })).toHaveCount(0);
    });
  }

  test('la peticion HTTP a una ruta del panel responde 307 al login, no 200', async ({
    request,
  }) => {
    const respuesta = await request.get('/admin/configuracion', {
      maxRedirects: 0,
    });
    expect(respuesta.status()).toBe(307);
    expect(respuesta.headers()['location']).toContain('/admin/login');
  });
});

/**
 * Los escenarios de login van en SERIE a proposito.
 *
 * `verificarCredenciales` bloquea la cuenta 15 minutos tras 5 intentos
 * fallidos (`src/lib/auth/credentials.ts`). En paralelo, los intentos fallidos
 * de un worker bloquean a los demas y el fallo no dice nada del producto.
 * Ademas los casos negativos usan un correo inexistente, que no incrementa el
 * contador de ninguna cuenta real.
 */
test.describe('login', () => {
  test.describe.configure({ mode: 'serial' });

  test('credenciales incorrectas no crean sesion', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Correo').fill('nadie-con-este-correo@example.com');
    await page.getByLabel('Contraseña').fill('una-clave-que-no-es');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(
      page.locator('[data-sonner-toast][data-type="error"]').first()
    ).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).toHaveURL(/\/admin\/login/);

    // La sesion sigue sin existir: navegar al panel vuelve a rebotar.
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('un correo mal formado lo rechaza la validacion antes de enviar', async ({
    page,
  }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Correo').fill('esto-no-es-un-correo');
    await page.getByLabel('Contraseña').fill('loquesea');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('alert').first()).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('la contraseña equivocada de una cuenta real tampoco entra', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Correo').fill(CREDENCIALES.email);
    await page.getByLabel('Contraseña').fill('clave-equivocada-de-proposito');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(
      page.locator('[data-sonner-toast][data-type="error"]').first()
    ).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).toHaveURL(/\/admin\/login/);

    // Un login correcto inmediatamente despues reinicia `failedLoginCount`,
    // para que este escenario no deje la cuenta a un paso del bloqueo.
    await iniciarSesion(page);
    await expect(page).toHaveURL(/\/admin(\/|$)/);
  });

  test('credenciales correctas entran y respetan el redirectTo', async ({ page }) => {
    await iniciarSesion(page, '/admin/proyectos');

    await expect(page).toHaveURL(/\/admin\/proyectos/);
    await expect(
      page.getByRole('heading', { name: 'Proyectos', level: 1 })
    ).toBeVisible();
  });

  test('cerrar sesion invalida el acceso al panel', async ({ page }) => {
    await iniciarSesion(page);

    // A menos de 1024 px la barra lateral esta plegada (`lg:flex`), asi que el
    // boton de salida vive dentro del menu. Se abre primero si hace falta.
    const abrirMenu = page.getByRole('button', { name: /Abrir el menú del panel/i });
    if (await abrirMenu.isVisible()) {
      await abrirMenu.click();
    }

    const salir = page.getByRole('button', { name: /Cerrar sesión/i });
    await salir.first().waitFor({ state: 'visible', timeout: 10_000 });
    await salir.first().click();
    await page.waitForURL(/\/admin\/login/, { timeout: 15_000 });

    await page.goto('/admin/configuracion');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('con sesion abierta, /admin/login redirige al panel', async ({ page }) => {
    await iniciarSesion(page);
    await page.goto('/admin/login');
    await expect(page).toHaveURL(/\/admin(\/|$)/);
    await expect(page).not.toHaveURL(/\/admin\/login/);
  });
});

test.describe('navegacion por teclado en el panel', () => {
  test('se puede llegar a la navegacion lateral y activarla con el teclado', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== 'chromium',
      'El foco por teclado se audita en escritorio.'
    );

    await iniciarSesion(page);

    // El primer tabulador debe dar el salto al contenido del panel.
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText(/Saltar al contenido/i);

    // Recorrer hasta el enlace de Hero y activarlo con Enter, sin tocar el raton.
    const enlaceHero = page.getByRole('link', { name: 'Hero', exact: true }).first();
    await enlaceHero.focus();
    await expect(enlaceHero).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/admin\/hero/);
  });

  test('todo elemento enfocable del panel muestra un indicador de foco visible', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'chromium', 'Se audita una sola vez, en escritorio.');

    await iniciarSesion(page, '/admin/hero');

    // Se tabula de verdad: `:focus-visible` depende de la modalidad de entrada,
    // asi que un `.focus()` programatico daria un falso negativo.
    const sinIndicador: string[] = [];
    const vistos = new Set<string>();

    for (let paso = 0; paso < 45; paso += 1) {
      await page.keyboard.press('Tab');

      const info = await page.evaluate(() => {
        const nodo = document.activeElement;
        if (!nodo || nodo === document.body) return null;

        const calculado = getComputedStyle(nodo);
        return {
          etiqueta: nodo.tagName,
          texto: (nodo.textContent ?? '').trim().slice(0, 40),
          id: nodo.id,
          outlineStyle: calculado.outlineStyle,
          outlineWidth: calculado.outlineWidth,
          boxShadow: calculado.boxShadow,
          enFormulario: Boolean(nodo.closest('main')),
        };
      });

      if (!info || !info.enFormulario) continue;

      const clave = `${info.etiqueta}#${info.id}:${info.texto}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);

      const tieneOutline =
        info.outlineStyle !== 'none' && parseFloat(info.outlineWidth) > 0;
      const tieneSombra = info.boxShadow !== 'none' && info.boxShadow !== '';

      if (!tieneOutline && !tieneSombra) {
        sinIndicador.push(`${clave} -> ${JSON.stringify(info)}`);
      }
    }

    expect(
      vistos.size,
      'el recorrido con Tab debe alcanzar controles del panel'
    ).toBeGreaterThan(3);
    expect(
      sinIndicador,
      `Elementos sin foco visible:\n${sinIndicador.join('\n')}`
    ).toEqual([]);
  });
});
