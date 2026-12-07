import { expect, test } from '@playwright/test';

/**
 * Reglas condicionales de las páginas de proyecto con 7 proyectos de prueba
 * (npm run test:prueba7): herramienta, anterior/siguiente y numeración (FR-012, FR-020, FR-021).
 * Orden de listado: fecha descendente, empate por slug (p04 y p05 comparten fecha).
 */
const MAS_RECIENTE = 'p07-mantenimiento-motores';
const MAS_ANTIGUO = 'p01-ventas-norte';

test.describe('Proyecto con 7 proyectos @prueba7', () => {
  for (const slug of ['p03-rutas-reparto', 'p06-precios-dinamicos']) {
    test(`${slug} (sin herramienta): no muestra el botón de herramienta ni 03 · ÚSALO`, async ({ page }) => {
      await page.goto(`/proyectos/${slug}/`);
      await expect(page.locator('.ficha .boton--primario')).toHaveCount(0);
      await expect(page.locator('.etiqueta-seccion', { hasText: 'ÚSALO' })).toHaveCount(0);
    });
  }

  test('el más reciente solo enlaza al siguiente y el más antiguo solo al anterior', async ({ page }) => {
    await page.goto(`/proyectos/${MAS_RECIENTE}/`);
    await expect(page.locator('[data-nav-anterior]')).toHaveCount(0);
    await expect(page.locator('[data-nav-siguiente]')).toHaveCount(1);
    await page.goto(`/proyectos/${MAS_ANTIGUO}/tecnico/`);
    await expect(page.locator('[data-nav-anterior]')).toHaveCount(1);
    await expect(page.locator('[data-nav-siguiente]')).toHaveCount(0);
  });

  test('el proyecto más antiguo es el 01', async ({ page }) => {
    await page.goto(`/proyectos/${MAS_ANTIGUO}/`);
    await expect(page.locator('nav.ruta [aria-current="page"]')).toHaveText('proyecto 01');
  });
});
