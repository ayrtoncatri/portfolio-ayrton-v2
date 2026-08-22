import { expect, test } from '@playwright/test';

/**
 * Carga del sitio publico (Definition of Done §7).
 *
 * Solo lectura: ningun escenario de este archivo escribe en la base, asi que
 * puede correr en paralelo y en los dos proyectos (escritorio y movil).
 */

const RUTAS_PUBLICAS = [
  { ruta: '/', h1: /Ayrton Catri/i, titulo: /Ayrton Catri/i },
  { ruta: '/sobre-mi', h1: /Sobre Mí/i, titulo: /Sobre Mí/i },
  { ruta: '/experiencia', h1: /Experiencia/i, titulo: /Experiencia/i },
  { ruta: '/proyectos', h1: /Proyectos/i, titulo: /Proyectos/i },
  { ruta: '/skills', h1: /Skills/i, titulo: /Skills/i },
  { ruta: '/contacto', h1: /Conversemos/i, titulo: /Contacto/i },
];

for (const { ruta, h1, titulo } of RUTAS_PUBLICAS) {
  test(`la ruta publica ${ruta} carga con un unico h1 y metadatos`, async ({ page }) => {
    const respuesta = await page.goto(ruta);
    expect(respuesta?.status()).toBe(200);

    await expect(page).toHaveTitle(titulo);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(h1);

    // Todo documento necesita descripcion para el buscador y para el share.
    const descripcion = page.locator('head meta[name="description"]');
    await expect(descripcion).toHaveAttribute('content', /.{50,}/);
  });
}

test('el detalle de cada proyecto publicado responde 200 y muestra su ficha', async ({
  page,
}) => {
  const slugs = [
    'beatbox-chile-plataforma-web',
    'tensalud-web',
    'ferreteria-elemento-web',
  ];

  for (const slug of slugs) {
    const respuesta = await page.goto(`/proyectos/${slug}`);
    expect(respuesta?.status(), `${slug} debe responder 200`).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByText('Tecnologías', { exact: true })).toBeVisible();
  }
});

test('un slug inexistente responde 404, no 500', async ({ page }) => {
  const respuesta = await page.goto('/proyectos/no-existe-este-proyecto');
  expect(respuesta?.status()).toBe(404);
});

test('la home muestra el contenido migrado de las cinco secciones', async ({ page }) => {
  await page.goto('/');

  // Experiencia: las dos empresas reales, con las fechas que fija D1/D4.
  await expect(page.getByText('Evoluciona SPA').first()).toBeVisible();
  await expect(page.getByText('Intellicore').first()).toBeVisible();

  // Proyectos: los tres publicados.
  await expect(page.getByText('Beatbox Chile', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('Tensalud Web').first()).toBeVisible();
  await expect(
    page.getByText('Ferretería Elemento', { exact: false }).first()
  ).toBeVisible();

  // Contacto: el correo que fija D13, y ninguna de las dos direcciones ficticias.
  const cuerpo = await page.locator('body').innerText();
  expect(cuerpo).toContain('catriayrton@gmail.com');
  expect(cuerpo).not.toContain('contacto@ayrton.dev');
  expect(cuerpo).not.toContain('tuemail@dominio.com');
});

test('el enlace de descarga del CV sirve un PDF', async ({ request }) => {
  const respuesta = await request.get('/api/cv');
  expect(respuesta.ok()).toBe(true);
  expect(respuesta.headers()['content-type']).toContain('pdf');
  const cuerpo = await respuesta.body();
  expect(cuerpo.byteLength).toBeGreaterThan(1000);
});

test('el viewport no bloquea el zoom del usuario', async ({ page }) => {
  await page.goto('/');
  const viewport = await page
    .locator('head meta[name="viewport"]')
    .getAttribute('content');

  expect(viewport).toBeTruthy();
  // WCAG 1.4.4: ni `user-scalable=no` ni un `maximum-scale` por debajo de 2.
  expect(viewport).not.toMatch(/user-scalable\s*=\s*(no|0)/i);
  expect(viewport).not.toMatch(/maximum-scale\s*=\s*(1(\.0)?|0?\.\d+)\b/i);
});

test('todas las imagenes del sitio publico declaran alt', async ({ page }) => {
  for (const ruta of ['/', '/sobre-mi', '/proyectos', '/experiencia']) {
    await page.goto(ruta);
    const imagenes = page.locator('img');
    const total = await imagenes.count();

    for (let i = 0; i < total; i += 1) {
      const imagen = imagenes.nth(i);
      const alt = await imagen.getAttribute('alt');
      const ocultaAlLector = await imagen.getAttribute('aria-hidden');

      // `alt=""` es valido y correcto para una imagen decorativa; lo que no
      // puede pasar es que el atributo no exista.
      expect(alt, `imagen ${i} de ${ruta} sin atributo alt`).not.toBeNull();
      if (alt === '') {
        expect(
          ocultaAlLector,
          `imagen decorativa ${i} de ${ruta} deberia ser aria-hidden`
        ).toBe('true');
      }
    }
  }
});

test('el salto al contenido principal existe y es alcanzable con teclado', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');

  const enfocado = page.locator(':focus');
  await expect(enfocado).toHaveText(/Saltar al contenido/i);
  await expect(enfocado).toHaveAttribute('href', '#contenido');
  await expect(page.locator('#contenido')).toHaveCount(1);
});
