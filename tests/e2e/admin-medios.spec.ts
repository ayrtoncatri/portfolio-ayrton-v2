import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import {
  aceptarConfirmaciones,
  esperarToastDeExito,
  esServidorDeDesarrollo,
  iniciarSesion,
  marca,
} from './soporte';

/**
 * Gestion de imagenes y del CV (brief §5: "subir, reemplazar, eliminar, con
 * preview antes de guardar").
 *
 * Corre en serie y solo en chromium: escribe en la base y en el disco.
 * Todo lo que sube lo borra al final.
 *
 * Solo se ejercita el driver `local`. Cloudinary y Vercel Blob NO se pueden
 * probar aqui: no hay credenciales en el entorno.
 */

test.describe.configure({ mode: 'serial' });

/** PNG valido de 1x1 px, generado en memoria para no depender de ficheros del repo. */
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

/** PDF minimo valido, suficiente para que el servidor lo acepte como documento. */
const PDF_MINIMO = Buffer.from(
  `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj
trailer<</Root 1 0 R>>
%%EOF
`,
  'utf8'
);

test.beforeEach(async ({ page }, info) => {
  test.skip(
    info.project.name !== 'chromium',
    'Escribe en disco y en la base: un solo proyecto.'
  );
  test.skip(
    !(await esServidorDeDesarrollo(page)),
    'El driver `local` esta prohibido con NODE_ENV=production (src/lib/storage/index.ts). ' +
      'Estos escenarios necesitan `pnpm dev`, o credenciales de Cloudinary / Vercel Blob.'
  );
  aceptarConfirmaciones(page);
  await iniciarSesion(page);
});

test('subir una imagen, editar su texto alternativo y eliminarla', async ({
  page,
}, info) => {
  const sufijo = marca(info);
  const alt = `Imagen de prueba ${sufijo}`;

  await page.goto('/admin/medios');

  await page.getByLabel('Elegir imagen para subir').setInputFiles({
    name: `${sufijo}.png`,
    mimeType: 'image/png',
    buffer: PNG_1X1,
  });
  await page
    .getByRole('textbox', { name: /^Texto alternativo \(obligatorio\)/ })
    .fill(alt);
  await page.getByRole('button', { name: 'Subir', exact: true }).click();
  await esperarToastDeExito(page);

  // READ: aparece en la biblioteca con su preview y con el alt correcto.
  // Se localiza por el `alt` de la miniatura, no por texto: el valor vive en el
  // `value` de un input y `hasText` no mira los valores de los controles.
  await page.reload();
  const fila = page
    .locator('li')
    .filter({ has: page.locator(`img[alt="${alt}"]`) })
    .first();
  await expect(fila).toBeVisible();
  await expect(fila.getByRole('textbox', { name: 'Texto alternativo' })).toHaveValue(alt);

  // UPDATE de metadatos.
  const altEditado = `${alt} editado`;
  await fila.getByRole('textbox', { name: 'Texto alternativo' }).fill(altEditado);
  await fila.getByRole('button', { name: 'Guardar datos' }).click();
  await esperarToastDeExito(page);

  await page.reload();
  const filaEditada = page
    .locator('li')
    .filter({ has: page.locator(`img[alt="${altEditado}"]`) })
    .first();
  await expect(filaEditada).toBeVisible();

  // DELETE.
  await filaEditada.getByRole('button', { name: /Eliminar/ }).click();
  await esperarToastDeExito(page);

  await page.reload();
  await expect(page.locator(`img[alt="${altEditado}"]`)).toHaveCount(0);
});

test('el servidor rechaza un formato de imagen no permitido', async ({ page }, info) => {
  const sufijo = marca(info);

  await page.goto('/admin/medios');
  await page.getByLabel('Elegir imagen para subir').setInputFiles({
    name: `${sufijo}.txt`,
    mimeType: 'text/plain',
    buffer: Buffer.from('esto no es una imagen', 'utf8'),
  });
  await page
    .getByRole('textbox', { name: /^Texto alternativo \(obligatorio\)/ })
    .fill(`Invalida ${sufijo}`);
  await page.getByRole('button', { name: 'Subir', exact: true }).click();

  await expect(
    page.locator('[data-sonner-toast][data-type="error"]').first()
  ).toBeVisible({
    timeout: 15_000,
  });

  await page.reload();
  await expect(page.getByText(`Invalida ${sufijo}`)).toHaveCount(0);
});

test('reemplazar el CV cambia lo que sirve /api/cv y no deja huerfano el anterior', async ({
  page,
  request,
}, info) => {
  const sufijo = marca(info);

  // Huella del PDF vigente antes de tocar nada.
  const antes = await request.get('/api/cv');
  expect(antes.ok()).toBe(true);
  const bytesAntes = await antes.body();
  const huellaAntes = createHash('sha256').update(bytesAntes).digest('hex');

  await page.goto('/admin/configuracion');
  await page.getByLabel('Elegir el PDF del CV').setInputFiles({
    name: `cv-${sufijo}.pdf`,
    mimeType: 'application/pdf',
    buffer: PDF_MINIMO,
  });
  await page.getByRole('button', { name: /Reemplazar CV|Subir CV/i }).click();
  await esperarToastDeExito(page);

  // El enlace publico debe servir el archivo nuevo, no el viejo.
  const despues = await request.get('/api/cv');
  expect(despues.ok()).toBe(true);
  const bytesDespues = await despues.body();
  const huellaDespues = createHash('sha256').update(bytesDespues).digest('hex');

  expect(huellaDespues, 'el CV servido debe ser el recien subido').not.toBe(huellaAntes);
  expect(despues.headers()['content-type']).toContain('pdf');

  // ---- Restauracion: la base debe quedar como estaba ----
  await page.goto('/admin/configuracion');
  await page.getByLabel('Elegir el PDF del CV').setInputFiles({
    name: 'cv-ayrton-catri.pdf',
    mimeType: 'application/pdf',
    buffer: bytesAntes,
  });
  await page.getByRole('button', { name: /Reemplazar CV|Subir CV/i }).click();
  await esperarToastDeExito(page);

  const restaurado = await request.get('/api/cv');
  const huellaRestaurada = createHash('sha256')
    .update(await restaurado.body())
    .digest('hex');
  expect(huellaRestaurada, 'el CV original debe quedar restaurado').toBe(huellaAntes);
});
