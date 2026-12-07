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
    await expect(page.locator('[data-tarjeta]').first().getByRole('link', { name: 'Resumen general', exact: true })).toHaveAttribute('href', /^\/proyectos\/[a-z0-9-]+\/$/);
  });

  test('el menú Proyectos lleva al índice', async ({ page }) => {
    await page.goto('/');
    await page.locator('.barra__menu').getByRole('link', { name: 'Proyectos' }).click();
    await expect(page).toHaveURL(/\/proyectos\/$/);
  });
});

test.describe('Tarjetas "Próximamente" en el índice (revisión 2, FR-059)', () => {
  for (const [ruta, texto] of [['/proyectos/', 'Próximamente'], ['/en/proyectos/', 'Coming soon']]) {
    test(`con 1 proyecto, 2 casillas decorativas (${ruta})`, async ({ page }, info) => {
      await page.goto(ruta);
      const vacias = page.locator('.indice-lista .tarjeta-vacia');
      await expect(vacias).toHaveCount(2);
      if (info.project.name === 'movil') {
        await expect(vacias.first()).toBeHidden();
        return;
      }
      await expect(vacias.first()).toBeVisible();
      await expect(vacias.first()).toHaveText(texto);
      await expect(vacias.first()).toHaveAttribute('aria-hidden', 'true');
      await expect(vacias.first().locator('a, button, [tabindex]')).toHaveCount(0);
    });
  }
});
