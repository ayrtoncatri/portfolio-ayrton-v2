import { expect, test } from '@playwright/test';
import { iniciarSesion } from './soporte';

/**
 * Comportamiento responsive en los tres anchos que pide el encargo de QA:
 * 375 px (movil), 768 px (tablet) y 1280 px (escritorio).
 *
 * Lo que se mide no es "se ve bien" (eso no lo puede afirmar un test) sino tres
 * hechos objetivos y reproducibles:
 *   1. No hay desbordamiento horizontal: `scrollWidth` no supera al viewport.
 *   2. La navegacion principal es alcanzable en los tres anchos, sea barra o menu.
 *   3. Ningun texto se sale de su contenedor hasta provocar scroll lateral.
 */

const ANCHOS = [
  { nombre: 'movil', width: 375, height: 812 },
  { nombre: 'tablet', width: 768, height: 1024 },
  { nombre: 'escritorio', width: 1280, height: 900 },
];

const RUTAS = [
  '/',
  '/sobre-mi',
  '/experiencia',
  '/proyectos',
  '/proyectos/beatbox-chile-plataforma-web',
  '/skills',
  '/contacto',
];

for (const ancho of ANCHOS) {
  test.describe(`${ancho.nombre} (${ancho.width}px)`, () => {
    test.use({ viewport: { width: ancho.width, height: ancho.height } });

    test('ninguna ruta publica desborda horizontalmente', async ({ page }) => {
      // QA-015 (resuelto): `/` y `/proyectos` desbordaban 104 px a 375 px.
      // La causa real no era el `truncate` de la categoria sino los grids
      // declarados sin columna base: sin `grid-cols-1`, la pista implicita es
      // `auto` y se dimensiona por el contenido, asi que la tarjeta medía 459 px
      // en un viewport de 375. Se agrego `grid-cols-1` a los seis grids que lo
      // omitian y ambas rutas quedaron en 0 px de desbordamiento, medido.
      // El `test.fail()` que cubria este escenario se retiro aqui.

      const desbordadas: string[] = [];

      for (const ruta of RUTAS) {
        await page.goto(ruta);
        // Un margen de 1 px absorbe el redondeo subpixel de los navegadores.
        const medida = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          cliente: document.documentElement.clientWidth,
        }));

        if (medida.scroll > medida.cliente + 1) {
          desbordadas.push(`${ruta}: scrollWidth ${medida.scroll} > ${medida.cliente}`);
        }
      }

      expect(
        desbordadas,
        `Rutas con scroll horizontal:\n${desbordadas.join('\n')}`
      ).toEqual([]);
    });

    test('la navegacion principal es alcanzable', async ({ page }) => {
      await page.goto('/');

      const barra = page.getByRole('navigation').first();
      const botonMenu = page.getByRole('button', { name: /Abrir menú de navegación/i });

      if (await botonMenu.isVisible()) {
        // Movil: el menu se despliega y sus enlaces quedan visibles.
        await botonMenu.click();
        await expect(page.getByRole('link', { name: 'Proyectos' }).first()).toBeVisible();
      } else {
        await expect(barra).toBeVisible();
        await expect(page.getByRole('link', { name: 'Proyectos' }).first()).toBeVisible();
      }
    });
  });
}

test.describe('panel de administracion en movil', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('el panel no desborda y su menu lateral se abre', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'Basta con una pasada.');

    await iniciarSesion(page, '/admin/experiencia');

    const medida = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      cliente: document.documentElement.clientWidth,
    }));
    expect(
      medida.scroll,
      'el panel no debe tener scroll horizontal a 375 px'
    ).toBeLessThanOrEqual(medida.cliente + 1);

    const botonMenu = page.getByRole('button', { name: /Abrir el menú del panel/i });
    await expect(botonMenu).toBeVisible();
    await botonMenu.click();
    await expect(
      page.getByRole('link', { name: 'Proyectos', exact: true })
    ).toBeVisible();
  });
});
