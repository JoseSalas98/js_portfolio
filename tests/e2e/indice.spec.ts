import { expect, test } from '@playwright/test';

test.describe('Índice de proyectos (US4)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('cabecera, menú resaltado y cuadrícula de 3 columnas', async ({ page }) => {
    await page.goto('/proyectos/');
    await expect(page.locator('.ruta')).toContainText('← inicio');
    await expect(page.locator('.ruta')).toContainText('proyectos');
    await expect(page.getByRole('heading', { level: 1, name: 'Proyectos' })).toBeVisible();
    await expect(page.locator('.barra__menu a[aria-current="page"]')).toHaveText('Proyectos');
    const columnas = await page.locator('[data-indice-lista]').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columnas).toBe(3);
    await expect(page.locator('[data-tarjeta]').first().getByRole('link', { name: 'Resumen general', exact: true })).toHaveAttribute('href', '/proyectos/proyecto-ejemplo/');
  });

  test('el menú Proyectos lleva al índice', async ({ page }) => {
    await page.goto('/');
    await page.locator('.barra__menu').getByRole('link', { name: 'Proyectos' }).click();
    await expect(page).toHaveURL(/\/proyectos\/$/);
  });
});
