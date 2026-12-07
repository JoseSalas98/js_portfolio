import { expect, test } from '@playwright/test';

test.describe('Inicio con 3 proyectos @prueba3', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('cuadrícula fija sin flechas ni contador', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-cuadricula]')).toHaveCount(1);
    await expect(page.locator('[data-carrusel-prev]')).toHaveCount(0);
    await expect(page.locator('[data-carrusel-next]')).toHaveCount(0);
    await expect(page.locator('[data-carrusel-contador]')).toHaveCount(0);
    await expect(page.locator('[data-tarjeta]')).toHaveCount(3);
  });

  test('sin casillas "Próximamente": la fila está completa', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tarjeta-vacia')).toHaveCount(0);
  });
});

test.describe('Inicio con 7 proyectos @prueba7', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('el carrusel no lleva casillas "Próximamente"', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tarjeta-vacia')).toHaveCount(0);
  });

  test('carrusel con los 6 más recientes', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-carrusel]')).toHaveCount(1);
    await expect(page.locator('[data-tarjeta]')).toHaveCount(6);
    const contador = page.locator('[data-carrusel-contador]');
    await expect(contador).toHaveText('1–3 de 6');
    await expect(page.locator('[data-carrusel-prev]')).toBeDisabled();
    await page.locator('[data-carrusel-next]').click();
    await expect(contador).not.toHaveText('1–3 de 6');
  });

  test('orden: fecha descendente y desempate por slug', async ({ page }) => {
    await page.goto('/');
    const nombres = await page.locator('[data-tarjeta] h3').allTextContents();
    expect(nombres.map((n) => n.trim())).toEqual([
      'Proyecto de prueba 7',
      'Proyecto de prueba 6',
      'Proyecto de prueba 4',
      'Proyecto de prueba 5',
      'Proyecto de prueba 3',
      'Proyecto de prueba 2',
    ]);
    const numeros = await page.locator('[data-tarjeta] .tarjeta__meta').allTextContents();
    expect(numeros[0]).toContain('proyecto 07');
    expect(numeros[2]).toContain('proyecto 04');
    expect(numeros[3]).toContain('proyecto 05');
  });

  test('sin JavaScript, flechas y contador ocultos pero la pista visible', async ({ browser }) => {
    const contexto = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await contexto.newPage();
    await page.goto('/');
    await expect(page.locator('[data-carrusel-pista]')).toBeVisible();
    await expect(page.locator('[data-carrusel-next]')).toBeHidden();
    await expect(page.locator('[data-carrusel-contador]')).toBeHidden();
    await contexto.close();
  });
});
