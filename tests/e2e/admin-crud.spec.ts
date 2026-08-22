import { expect, test } from '@playwright/test';
import {
  aceptarConfirmaciones,
  esperarToastDeExito,
  iniciarSesion,
  marca,
} from './soporte';

/**
 * CRUD de una entidad de cada tipo (Definition of Done §7).
 *
 * Tipos cubiertos:
 *   - coleccion ordenable con pagina propia .... Experiencia y Proyectos
 *   - coleccion ordenable anidada .............. Categoria de skills y Skill
 *   - singleton editable ....................... Hero
 *
 * Reglas de higiene:
 *   - Serie, no paralelo: comparten una unica base de Postgres.
 *   - Solo en el proyecto `chromium`, por el mismo motivo.
 *   - Cada escenario borra lo que creo. Los cambios sobre singletons se
 *     revierten al valor original leido antes de tocar nada.
 */

test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ page }, info) => {
  test.skip(
    info.project.name !== 'chromium',
    'Los escenarios de escritura corren en un solo proyecto: la base es compartida.'
  );
  aceptarConfirmaciones(page);
  await iniciarSesion(page);
});

test.describe('Experiencia, coleccion ordenable', () => {
  test('crear, leer, editar, reordenar y eliminar', async ({ page }, info) => {
    const sufijo = marca(info);
    const empresa = `Empresa ${sufijo}`;
    const empresaEditada = `${empresa} editada`;

    // ---------- CREATE ----------
    await page.goto('/admin/experiencia/nueva');
    await page.locator('#company').fill(empresa);
    await page.locator('#role').fill('Ingeniero de pruebas');
    await page.locator('#location').fill('Santiago, Chile');
    await page.locator('#startDate').fill('2020-01-01');
    await page.locator('#endDate').fill('2020-12-31');
    await page.locator('#periodLabel').fill('Enero 2020 - Diciembre 2020');
    await page
      .locator('#summary')
      .fill('Registro creado por la bateria automatizada de QA para validar el alta.');
    await page.getByRole('button', { name: 'Crear experiencia' }).click();
    await esperarToastDeExito(page);

    // ---------- READ ----------
    await page.goto('/admin/experiencia');
    await expect(page.getByText(`Ingeniero de pruebas · ${empresa}`)).toBeVisible();

    // ---------- UPDATE ----------
    const fila = page.locator('li', { hasText: empresa }).first();
    await fila.getByRole('link', { name: 'Editar' }).click();
    await page.waitForURL(/\/admin\/experiencia\/[^/]+$/);
    await page.locator('#company').fill(empresaEditada);
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await esperarToastDeExito(page);

    await page.goto('/admin/experiencia');
    await expect(
      page.getByText(`Ingeniero de pruebas · ${empresaEditada}`)
    ).toBeVisible();

    // ---------- REORDER + PERSISTENCIA ----------
    const titulosAntes = await page
      .locator('main ul > li p > span.truncate')
      .allInnerTexts();
    expect(titulosAntes.length).toBeGreaterThan(1);

    const indiceInicial = titulosAntes.findIndex((t) => t.includes(empresaEditada));
    expect(indiceInicial).toBeGreaterThan(0);

    await page.getByRole('button', { name: new RegExp(`^Subir .*${sufijo}`) }).click();
    await page.getByRole('button', { name: 'Guardar orden' }).click();
    await esperarToastDeExito(page);

    // Recargar de verdad: el orden tiene que venir de la base, no del estado local.
    await page.reload();
    const titulosDespues = await page
      .locator('main ul > li p > span.truncate')
      .allInnerTexts();
    const indiceFinal = titulosDespues.findIndex((t) => t.includes(empresaEditada));
    expect(indiceFinal, 'el orden nuevo debe sobrevivir a una recarga completa').toBe(
      indiceInicial - 1
    );

    // ---------- DELETE ----------
    await page
      .locator('li', { hasText: empresaEditada })
      .first()
      .getByRole('button', { name: 'Eliminar' })
      .click();
    await esperarToastDeExito(page);

    await page.reload();
    await expect(page.getByText(empresaEditada)).toHaveCount(0);
  });

  test('el servidor rechaza una fecha de termino anterior a la de inicio', async ({
    page,
  }, info) => {
    const sufijo = marca(info);

    await page.goto('/admin/experiencia/nueva');
    await page.locator('#company').fill(`Invalida ${sufijo}`);
    await page.locator('#role').fill('Cargo de prueba');
    await page.locator('#location').fill('Santiago, Chile');
    await page.locator('#startDate').fill('2024-06-01');
    await page.locator('#endDate').fill('2023-01-01');
    await page.locator('#periodLabel').fill('Periodo imposible');
    await page
      .locator('#summary')
      .fill('Descripcion suficientemente larga para pasar la validacion de longitud.');
    await page.getByRole('button', { name: 'Crear experiencia' }).click();

    await expect(
      page.getByText('La fecha de término no puede ser anterior a la de inicio.').first()
    ).toBeVisible();

    // Y sobre todo: no se creo nada.
    await page.goto('/admin/experiencia');
    await expect(page.getByText(`Invalida ${sufijo}`)).toHaveCount(0);
  });
});

test.describe('Proyectos, coleccion ordenable con slug unico', () => {
  test('crear, editar y eliminar', async ({ page }, info) => {
    const sufijo = marca(info);
    const titulo = `Proyecto ${sufijo}`;

    await page.goto('/admin/proyectos/nuevo');
    await page.locator('#title').fill(titulo);
    await page.locator('#slug').fill(sufijo);
    await page.locator('#category').fill('QA / Automatizacion');
    await page.locator('#year').fill('2026');
    await page.locator('#role').fill('Responsable de calidad');
    await page
      .locator('#summary')
      .fill('Proyecto creado por la bateria de QA para validar el alta y la baja.');
    await page
      .locator('#description')
      .fill(
        'Descripcion larga del proyecto de prueba, creada por la bateria automatizada.'
      );
    await page.getByRole('button', { name: 'Crear proyecto' }).click();
    await esperarToastDeExito(page);

    await page.goto('/admin/proyectos');
    await expect(page.getByText(titulo).first()).toBeVisible();

    // UPDATE
    await page
      .locator('li', { hasText: titulo })
      .first()
      .getByRole('link', { name: 'Editar' })
      .click();
    await page.waitForURL(/\/admin\/proyectos\/[^/]+$/);
    await page.locator('#role').fill('Responsable de calidad (editado)');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await esperarToastDeExito(page);

    // DELETE
    await page.goto('/admin/proyectos');
    await page
      .locator('li', { hasText: titulo })
      .first()
      .getByRole('button', { name: 'Eliminar' })
      .click();
    await esperarToastDeExito(page);
    await page.reload();
    await expect(page.getByText(titulo)).toHaveCount(0);
  });

  /**
   * QA-012 (defecto conocido, severidad mayor).
   *
   * El servidor SI rechaza publicar sin portada; comprobado invocando
   * `crearProyecto` por POST directo, que responde
   * `{"ok":false,"error":"Para publicar un proyecto necesitas una imagen de portada."}`.
   *
   * Lo que falla es la interfaz: el resolver de React Hook Form corta el envio
   * antes de llegar al servidor y adjunta el error a `coverImageId`, un campo
   * que no tiene hueco visible en el formulario. Resultado: el boton no hace
   * nada, sin toast y sin mensaje.
   *
   * Se marca `test.fail()` a proposito: el escenario describe el comportamiento
   * CORRECTO. El dia que se arregle el defecto, Playwright avisara de que este
   * test "paso inesperadamente" y habra que quitarle el `fail`.
   */
  test.fail(
    'publicar sin portada avisa al usuario (QA-012: hoy falla en silencio)',
    async ({ page }, info) => {
      const sufijo = marca(info);
      const titulo = `Sin portada ${sufijo}`;

      await page.goto('/admin/proyectos/nuevo');
      await page.locator('#title').fill(titulo);
      await page.locator('#slug').fill(sufijo);
      await page.locator('#category').fill('QA');
      await page.locator('#year').fill('2026');
      await page.locator('#role').fill('QA');
      await page
        .locator('#summary')
        .fill('Resumen suficientemente largo para superar la validacion minima.');
      await page
        .locator('#description')
        .fill(
          'Descripcion suficientemente larga para superar la validacion minima del detalle.'
        );
      await page.locator('#project-published').check();
      await page.getByRole('button', { name: 'Crear proyecto' }).click();

      // Algo tiene que decirle al usuario por que no se guardo: toast o mensaje
      // junto al campo. Hoy no aparece ninguno de los dos.
      await expect(
        page
          .locator('[data-sonner-toast][data-type="error"]')
          .or(
            page.getByText('Para publicar un proyecto necesitas una imagen de portada.')
          )
          .first()
      ).toBeVisible({ timeout: 8_000 });
    }
  );

  test('el proyecto NO se crea cuando se intenta publicar sin portada', async ({
    page,
  }, info) => {
    const sufijo = marca(info);
    const titulo = `Sin portada ${sufijo}`;

    await page.goto('/admin/proyectos/nuevo');
    await page.locator('#title').fill(titulo);
    await page.locator('#slug').fill(sufijo);
    await page.locator('#category').fill('QA');
    await page.locator('#year').fill('2026');
    await page.locator('#role').fill('QA');
    await page
      .locator('#summary')
      .fill('Resumen suficientemente largo para superar la validacion minima.');
    await page
      .locator('#description')
      .fill(
        'Descripcion suficientemente larga para superar la validacion minima del detalle.'
      );
    await page.locator('#project-published').check();
    await page.getByRole('button', { name: 'Crear proyecto' }).click();
    await page.waitForTimeout(1500);

    // Lo importante para la integridad de los datos: no se creo nada.
    await page.goto('/admin/proyectos');
    await expect(page.getByText(titulo)).toHaveCount(0);
  });
});

test.describe('Skills, coleccion anidada', () => {
  test('crear categoria, crear skills dentro, reordenar y limpiar', async ({
    page,
  }, info) => {
    const sufijo = marca(info);
    const categoria = `Categoria ${sufijo}`;

    await page.goto('/admin/skills');

    // CREATE categoria
    await page.getByRole('button', { name: /Nueva categoría/i }).click();
    await page.getByRole('textbox', { name: /^Nombre de la categoría/ }).fill(categoria);
    await page.getByRole('textbox', { name: /^Identificador \(slug\)/ }).fill(sufijo);
    await page.getByRole('button', { name: 'Crear categoría' }).click();
    await esperarToastDeExito(page);

    await page.reload();
    await expect(page.getByText(categoria).first()).toBeVisible();

    // CREATE dos skills dentro de esa categoria.
    //
    // Ojo: el boton que ABRE el formulario y el que lo ENVIA se llaman igual,
    // "Agregar habilidad" (QA-013). Por eso el envio se busca dentro del
    // `form`, que es lo unico que los distingue sin ambiguedad.
    for (const nombre of ['Alfa QA', 'Beta QA']) {
      const bloque = page.getByRole('group', { name: new RegExp(categoria) }).last();
      await bloque.getByRole('button', { name: 'Agregar habilidad' }).click();

      const formulario = bloque
        .locator('form')
        .filter({ has: page.locator('[id^="skill-nombre-nueva-"]') })
        .last();
      await formulario.locator('[id^="skill-nombre-nueva-"]').fill(nombre);
      await formulario.locator('button[type="submit"]').click();
      await esperarToastDeExito(page);
      await page.waitForTimeout(800);
    }

    await page.reload();
    const bloqueTrasCrear = page
      .getByRole('group', { name: new RegExp(categoria) })
      .last();
    await expect(bloqueTrasCrear.getByText('Alfa QA').first()).toBeVisible();
    await expect(bloqueTrasCrear.getByText('Beta QA').first()).toBeVisible();

    // REORDER: Beta sube a la primera posicion y debe persistir tras recargar.
    await bloqueTrasCrear.getByRole('button', { name: /^Subir Beta QA/ }).click();
    await bloqueTrasCrear.getByRole('button', { name: 'Guardar orden' }).click();
    await esperarToastDeExito(page);

    await page.reload();
    const bloqueTrasOrdenar = page
      .getByRole('group', { name: new RegExp(categoria) })
      .last();
    const nombres = await bloqueTrasOrdenar
      .locator('ul > li p > span.truncate')
      .allInnerTexts();
    expect(nombres[0], 'el orden guardado debe sobrevivir a la recarga').toBe('Beta QA');

    // DELETE: primero las skills, luego la categoria.
    for (const nombre of ['Beta QA', 'Alfa QA']) {
      const bloqueActual = page
        .getByRole('group', { name: new RegExp(categoria) })
        .last();
      await bloqueActual
        .locator('li', { hasText: nombre })
        .first()
        .getByRole('button', { name: 'Eliminar' })
        .click();
      await esperarToastDeExito(page);
      await page.waitForTimeout(500);
    }

    await page.reload();
    await page
      .locator('li', { hasText: categoria })
      .first()
      .getByRole('button', { name: 'Eliminar' })
      .click();
    await esperarToastDeExito(page);

    await page.reload();
    await expect(page.getByText(categoria)).toHaveCount(0);
  });
});

test.describe('Hero, singleton editable', () => {
  test('editar el titulo, verlo en el sitio publico sin redeploy y revertir', async ({
    page,
  }, info) => {
    const sufijo = marca(info);
    const tituloDePrueba = `HERO ${sufijo}`.slice(0, 60);

    await page.goto('/admin/hero');
    const campoTitulo = page.locator('#title');
    await expect(campoTitulo).not.toHaveValue('');
    const original = await campoTitulo.inputValue();

    await campoTitulo.fill(tituloDePrueba);
    await page.getByRole('button', { name: /^Guardar/ }).click();
    await esperarToastDeExito(page);

    // Sin redeploy: la home publica debe traer el valor nuevo (brief §5).
    await page.goto('/');
    await expect(page.locator('h1')).toContainText(tituloDePrueba);

    // Revertir.
    await page.goto('/admin/hero');
    await page.locator('#title').fill(original);
    await page.getByRole('button', { name: /^Guardar/ }).click();
    await esperarToastDeExito(page);

    await page.goto('/');
    await expect(page.locator('h1')).toContainText(original);
  });

  test('el servidor rechaza un titulo vacio y no toca la base', async ({ page }) => {
    await page.goto('/admin/hero');
    const campoTitulo = page.locator('#title');
    // Sin esta espera se puede leer el input antes de que React Hook Form
    // aplique sus `defaultValues`, y `original` saldria vacio.
    await expect(campoTitulo).not.toHaveValue('');
    const original = await campoTitulo.inputValue();

    await campoTitulo.fill('');
    await page.getByRole('button', { name: /^Guardar/ }).click();
    await expect(page.getByRole('alert').first()).toBeVisible();

    await page.reload();
    await expect(page.locator('#title')).toHaveValue(original);
  });
});
