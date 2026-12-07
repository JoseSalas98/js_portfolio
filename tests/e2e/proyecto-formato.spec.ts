import { expect, test } from '@playwright/test';

/** Formato del primer proyecto real, con el fixture p07 (sin videos ni enlaces todavía). */
test.describe('Proyecto con fuente, tabla y pendientes ocultos @prueba7', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));
  const base = '/proyectos/p07-mantenimiento-motores/';

  test('general: sin video del problema, El camino pasa a ser 01', async ({ page }) => {
    await page.goto(base);
    await expect(page.locator('.cabecera__tipo')).toHaveText('2025 · Proyecto individual · Test project 7');
    await expect(page.locator('#problema-titulo')).toHaveCount(0);
    await expect(page.locator('[data-usalo]')).toHaveCount(0);
    await expect(page.locator('.etiqueta-seccion').first()).toHaveText('01 · EL CAMINO');
    const ficha = page.locator('.ficha');
    await expect(ficha).toContainText('Python · SQL · CatBoost');
    await expect(ficha).toContainText('CON IA');
    await expect(ficha).toContainText('(la IA guía, yo decido)');
    // Sin enlaces: no hay botones de GitHub ni de herramienta.
    await expect(ficha.locator('.ficha__botones')).toHaveCount(0);
  });

  test('técnico: fuente por dato, tabla y nota en resultados', async ({ page }) => {
    await page.goto(`${base}tecnico/`);
    await expect(page.locator('.tetapa__fuente').first()).toHaveText('fuente: lámina 4');
    await expect(page.locator('.evidencia')).toHaveCount(0);
    const r = page.locator('#resultados');
    await expect(r).toContainText('medido en: año de prueba');
    await expect(r).toContainText('fuente: lámina 24');
    await expect(r.locator('table th[scope="col"]')).toHaveText(['Pronóstico', 'WAPE', 'Exceso']);
    await expect(r.locator('tbody tr')).toHaveCount(2);
    await expect(r.locator('.resultados__nota')).toHaveText('Nota bajo la tabla de prueba.');
  });

  test('tarjeta sin video: sin play ni duración', async ({ page }) => {
    await page.goto('/proyectos/');
    const tarjeta = page.locator('[data-slug="p07-mantenimiento-motores"]');
    await expect(tarjeta.locator('.tarjeta__play')).toHaveCount(0);
    await expect(tarjeta.locator('.tarjeta__duracion')).toHaveCount(0);
  });
});
