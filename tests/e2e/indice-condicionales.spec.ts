import { expect, test } from '@playwright/test';

test.describe('Índice con 3 proyectos @prueba3', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));
  test('sin filtros', async ({ page }) => {
    await page.goto('/proyectos/');
    await expect(page.locator('[data-tarjeta]')).toHaveCount(3);
    await expect(page.locator('[data-filtros]')).toHaveCount(0);
  });

  test('sin casillas "Próximamente"', async ({ page }) => {
    await page.goto('/proyectos/');
    await expect(page.locator('.tarjeta-vacia')).toHaveCount(0);
  });
});

test.describe('Índice con 7 proyectos @prueba7', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('2 casillas "Próximamente" que se ocultan al filtrar y vuelven con "todas"', async ({ page }) => {
    await page.goto('/proyectos/');
    const vacias = page.locator('.tarjeta-vacia');
    await expect(vacias).toHaveCount(2);
    await expect(vacias.first()).toBeVisible();
    await page.locator('[data-filtro="pronostico"]').click();
    await expect(vacias.first()).toBeHidden();
    await page.locator('[data-filtro="todas"]').click();
    await expect(vacias.first()).toBeVisible();
    // Al reordenar siguen al final de la lista.
    await page.locator('select[data-orden]').selectOption('antiguos');
    expect(await page.locator('.indice-lista > li').last().getAttribute('class')).toContain('tarjeta-vacia');
  });

  test('filtrar por categoría, restaurar y ordenar sin recargar', async ({ page }) => {
    await page.goto('/proyectos/');
    const tarjetas = page.locator('[data-tarjeta]');
    const visibles = page.locator('[data-tarjeta]:not([hidden])');
    const estado = page.locator('[data-filtros-estado]');
    await expect(page.locator('[data-filtros]')).toBeVisible();
    await expect(tarjetas).toHaveCount(7);
    await expect(estado).toHaveText('7 proyectos');

    await page.locator('[data-filtro="pronostico"]').click();
    await expect(page.locator('[data-filtro="pronostico"]')).toHaveAttribute('aria-pressed', 'true');
    const n = await visibles.count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(7);
    for (const c of await visibles.evaluateAll((els) => els.map((e) => e.getAttribute('data-categoria')))) expect(c).toBe('pronostico');
    await expect(estado).toHaveText(`${n} proyectos`);

    await page.locator('[data-filtro="todas"]').click();
    await expect(visibles).toHaveCount(7);

    const antes = await tarjetas.evaluateAll((els) => els.map((e) => e.getAttribute('data-slug')));
    await page.evaluate(() => ((window as unknown as { marca: number }).marca = 1));
    await page.locator('select[data-orden]').selectOption('antiguos');
    const despues = await tarjetas.evaluateAll((els) => els.map((e) => e.getAttribute('data-slug')));
    expect(despues[0]).toBe('p01-ventas-norte');
    expect(despues).not.toEqual(antes);
    expect(await page.evaluate(() => (window as unknown as { marca?: number }).marca)).toBe(1);
  });

  test('sin JavaScript los filtros no aparecen y se ven todos', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/proyectos/');
    await expect(page.locator('[data-filtros]')).toBeHidden();
    await expect(page.locator('[data-tarjeta]')).toHaveCount(7);
    await ctx.close();
  });
});
