import { expect, test } from '@playwright/test';
import { fijarTema } from './utilidades-revision2';

/** Modo claro y oscuro (revisión 2, US10, FR-069 a FR-072, SC-012 y SC-013). */
const fondo = (page: import('@playwright/test').Page, sel = 'body') =>
  page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundColor);
const color = (page: import('@playwright/test').Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => getComputedStyle(e).color);

test.describe('Modo claro y oscuro', () => {
  test('sin elección guardada sigue al sistema', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await fondo(page)).toBe('rgb(33, 26, 22)');
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await fondo(page)).toBe('rgb(241, 232, 216)');
  });

  for (const [ruta, oscuro, claro] of [
    ['/', 'Activar modo oscuro', 'Activar modo claro'],
    ['/en/', 'Switch to dark mode', 'Switch to light mode'],
  ]) {
    test(`el botón alterna, se guarda y se conserva al recargar y navegar (${ruta})`, async ({ page }, info) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(ruta);
      if (info.project.name === 'movil') await page.locator('.barra__inicio').click();
      const boton = page.locator('[data-tema-toggle]:visible');
      await expect(boton).toHaveCount(1);
      await expect(boton).toHaveAttribute('aria-pressed', 'false');
      await expect(boton).toHaveAttribute('aria-label', oscuro);
      const caja = await boton.boundingBox();
      expect(caja!.width).toBeGreaterThanOrEqual(44);
      expect(caja!.height).toBeGreaterThanOrEqual(44);

      await boton.click();
      expect(await fondo(page)).toBe('rgb(33, 26, 22)');
      await expect(boton).toHaveAttribute('aria-pressed', 'true');
      await expect(boton).toHaveAttribute('aria-label', claro);
      expect(await page.evaluate(() => localStorage.getItem('tema'))).toBe('oscuro');

      await page.reload();
      expect(await fondo(page)).toBe('rgb(33, 26, 22)');
      if (info.project.name === 'movil') await page.locator('.barra__inicio').click();
      await page.locator(info.project.name === 'movil' ? '.barra__popover a' : '.barra__menu a').first().click();
      await page.waitForURL(/historia/);
      expect(await fondo(page)).toBe('rgb(33, 26, 22)');
      expect(await page.evaluate(() => document.documentElement.dataset.tema)).toBe('oscuro');
    });
  }

  test('sin destello: el modo guardado ya está puesto en el primer cuadro', async ({ page }) => {
    await fijarTema(page, 'oscuro');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => {
      requestAnimationFrame(() => {
        (window as unknown as { __primer: string }).__primer = `${document.documentElement.dataset.tema}|${getComputedStyle(document.body).backgroundColor}`;
      });
    });
    await page.goto('/');
    await page.waitForFunction(() => (window as unknown as { __primer?: string }).__primer);
    expect(await page.evaluate(() => (window as unknown as { __primer: string }).__primer)).toBe('oscuro|rgb(33, 26, 22)');
  });

  test('en oscuro: consola y logros en claro, pantallas oscuras, pie igual que en claro', async ({ page }, info) => {
    test.skip(info.project.name !== 'escritorio');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const pieClaro = [await fondo(page, '.pie'), await color(page, '.pie')];

    await page.evaluate(() => localStorage.setItem('tema', 'oscuro'));
    await page.reload();
    expect(await fondo(page, '.consola__pantalla')).toBe('rgb(241, 232, 216)');
    expect(await color(page, '.consola__linea2')).toBe('rgb(42, 34, 29)');
    expect(await color(page, '.consola__why')).toBe('rgb(142, 68, 36)');
    expect(await fondo(page, '.hero__trayectoria')).toBe('rgb(230, 220, 200)');
    expect(await fondo(page, '.tv__pantalla')).toBe('rgb(18, 14, 12)');
    expect([await fondo(page, '.pie'), await color(page, '.pie')]).toEqual(pieClaro);
  });

  test('sin JavaScript manda el sistema y el botón no aparece', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
    const page = await ctx.newPage();
    await page.goto('/');
    expect(await fondo(page)).toBe('rgb(33, 26, 22)');
    await expect(page.locator('[data-tema-toggle]:visible')).toHaveCount(0);
    await ctx.close();
  });
});
