import { expect, test } from '@playwright/test';

/**
 * Revisión 2, FR-006a / US1 escenario 3c / SC-016: las líneas de logros.txt se escriben en
 * orden, después de la consola, sin cambiar el tamaño de la ventana. El texto real está completo
 * en el HTML siempre; con movimiento reducido o sin JS se ve completo de entrada.
 */
const LOGRO_ES = 'NLP con Azure OpenAI';

test.describe('Escritura de logros.txt', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio', 'se prueba en escritorio'));

  test('se escribe en orden después de la consola y la ventana no cambia de alto', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const real = page.locator('[data-escribir]');
    const altoInicial = (await real.boundingBox())!.height;
    const completo = (await real.innerText()).replace(/\s+/g, ' ').trim();

    // Mientras la consola escribe, los logros todavía no empezaron.
    await page.waitForTimeout(800);
    await expect(real).toHaveAttribute('data-escritura', 'pendiente');

    // Muestras de la copia visible: cada una es prefijo de la siguiente.
    await expect(real).toHaveAttribute('data-escritura', 'escribiendo', { timeout: 6000 });
    const consolaTermino = await page.locator('[data-consola] .escribir--2').evaluate((el) => el.getAnimations().every((a) => a.playState === 'finished'));
    expect(consolaTermino).toBe(true);
    const muestras: string[] = [];
    for (let i = 0; i < 12; i++) {
      const texto = await page.locator('.hero__copia').evaluate((el) => el.textContent ?? '').catch(() => null);
      if (texto === null) break;
      muestras.push(texto.replace(/\s+/g, ''));
      await page.waitForTimeout(200);
    }
    expect(muestras.length).toBeGreaterThan(3);
    for (let i = 1; i < muestras.length; i++) expect(muestras[i]!.startsWith(muestras[i - 1]!)).toBe(true);
    expect(new Set(muestras).size).toBeGreaterThan(2);

    await expect(real).toHaveAttribute('data-escritura', 'terminada', { timeout: 15000 });
    await expect(page.locator('.hero__copia')).toHaveCount(0);
    expect((await real.boundingBox())!.height).toBeCloseTo(altoInicial, 0);
    expect((await real.innerText()).replace(/\s+/g, ' ').trim()).toBe(completo);
    const color = await real.locator('.hero__logro').first().evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('el árbol de accesibilidad tiene el texto completo una sola vez durante la escritura', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('[data-escribir]')).toHaveAttribute('data-escritura', 'escribiendo', { timeout: 6000 });
    const arbol = await page.locator('.hero__logros').ariaSnapshot();
    expect(arbol.split(LOGRO_ES).length - 1).toBe(1);
  });

  test('con movimiento reducido el texto está completo de entrada y no hay copia', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('[data-escribir]')).toContainText(LOGRO_ES);
    await expect(page.locator('[data-escribir]')).toBeVisible();
    await page.waitForTimeout(4000);
    await expect(page.locator('.hero__copia')).toHaveCount(0);
    const color = await page.locator('.hero__logro').first().evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toBe('rgba(0, 0, 0, 0)');
  });
});

test.describe('Escritura de logros.txt sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('el texto completo se ve al cargar', async ({ page }, info) => {
    test.skip(info.project.name !== 'escritorio');
    await page.goto('/');
    await expect(page.locator('[data-escribir]')).toContainText(LOGRO_ES);
    await expect(page.locator('.hero__copia')).toHaveCount(0);
    const color = await page.locator('.hero__logro').first().evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toBe('rgba(0, 0, 0, 0)');
  });
});
