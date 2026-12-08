import { test, expect, type Page } from '@playwright/test';

/**
 * Parte medible de SC-010 (revisión 2): sin huecos grandes a 1440 px, según las maquetas aprobadas
 * en kit-portafolio/maquetas-revision-2/.
 */
const caja = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right, width: r.width };
  });

test.describe('Inicio: TV sobre el mueble VHS (FR-058)', () => {
  for (const ruta of ['/', '/en/']) {
    test(`a 1440 px, columnas alineadas y fila de botones centrada (${ruta})`, async ({ page }, info) => {
      test.skip(info.project.name !== 'escritorio');
      await page.goto(ruta);
      await page.evaluate(() => document.fonts.ready);
      const consola = await caja(page, '.hero__izquierda > :first-child');
      const tv = await caja(page, '.tv');
      const logros = await caja(page, '.hero__logros');
      const mueble = await caja(page, '.mueble');
      expect(Math.abs(tv.top - consola.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(mueble.bottom - logros.bottom)).toBeLessThanOrEqual(2);

      const accion = await caja(page, '.hero__accion .hero__botones');
      const contenedor = await caja(page, '.hero__grilla');
      const centro = (c: { left: number; right: number }) => (c.left + c.right) / 2;
      expect(Math.abs(centro(accion) - centro(contenedor))).toBeLessThanOrEqual(2);
      expect(accion.top).toBeGreaterThan(Math.max(logros.bottom, mueble.bottom));
    });
  }

  test('el mueble es decorativo y muestra el título del video y tres cintas', async ({ page }) => {
    await page.goto('/');
    const mueble = page.locator('.mueble');
    await expect(mueble).toHaveAttribute('aria-hidden', 'true');
    await expect(mueble.locator('.casetera__etiqueta')).toHaveText('Soltar para volar');
    await expect(mueble.locator('.cinta')).toHaveCount(3);
    await page.goto('/en/');
    await expect(page.locator('.casetera__etiqueta')).toHaveText('Let go and take off');
    await expect(page.locator('.cinta__titulo').first()).toHaveText('WarGames');
  });

  test('los carretes giran solo si se permite el movimiento', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    expect(await page.locator('.casetera__carrete').first().evaluate((e) => e.getAnimations().length)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    expect(await page.locator('.casetera__carrete').first().evaluate((e) => e.getAnimations().length)).toBe(0);
  });

  test('a 375 px: texto y logros, luego TV y mueble, luego disponibilidad y botones', async ({ page }, info) => {
    test.skip(info.project.name !== 'movil');
    await page.goto('/');
    const orden = ['.hero__logros', '.tv', '.mueble', '.hero__disponible', '.hero__botones'];
    const tops = [];
    for (const s of orden) tops.push((await caja(page, s)).top);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(375);
  });
});

test.describe('Cabeceras del índice, Mi historia y proyecto (FR-060 a FR-062)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  for (const prefijo of ['', '/en']) {
    test(`índice: ventana de las dos versiones a la derecha del título (${prefijo || '/'})`, async ({ page }) => {
      await page.goto(`${prefijo}/proyectos/`);
      const ventana = page.locator('.indice-cabecera__versiones');
      await expect(ventana).toBeVisible();
      await expect(ventana).toContainText(prefijo ? 'Each project has two versions:' : 'Cada proyecto tiene dos versiones:');
      const contenedor = await caja(page, '.indice-cabecera__fila');
      const v = await caja(page, '.indice-cabecera__versiones');
      expect(v.left).toBeGreaterThan(contenedor.left + contenedor.width / 2);
    });

    for (const [ruta, ventana, fila] of [
      ['/mi-historia/', '.perfil', '.historia-cabecera__fila'],
      ['/proyectos/demand-driven-replenishment/', '.ficha', '.cabecera__fila'],
      ['/proyectos/demand-driven-replenishment/tecnico/', '.ficha', '.cabecera__fila'],
    ]) {
      test(`${ruta}: nota a la derecha del título y ${ventana} a lo ancho, debajo (${prefijo || '/'})`, async ({ page }) => {
        await page.goto(`${prefijo}${ruta}`);
        const f = await caja(page, fila);
        const nota = await caja(page, `${fila} .nota`);
        const v = await caja(page, ventana);
        expect(nota.left).toBeGreaterThan(f.left + f.width / 2);
        expect(Math.abs(v.width - f.width)).toBeLessThanOrEqual(2);
        expect(v.top).toBeGreaterThan(f.bottom);
      });
    }

    test(`resumen general: el video del problema ocupa todo el contenedor (${prefijo || '/'})`, async ({ page }) => {
      await page.goto(`${prefijo}/proyectos/demand-driven-replenishment/`);
      const video = await caja(page, '.problema .ventana-video');
      const fila = await caja(page, '.cabecera__fila');
      expect(Math.abs(video.width - fila.width)).toBeLessThanOrEqual(2);
    });
  }
});
