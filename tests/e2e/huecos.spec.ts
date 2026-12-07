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
