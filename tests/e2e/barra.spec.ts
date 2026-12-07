import { expect, test, type Page } from '@playwright/test';
import { RUTAS, SLUG_PROYECTO } from './utilidades';
import { altoBarra } from './utilidades-revision2';

/**
 * Revisión 2, US1 escenarios 3a y 3b (FR-002, FR-002a, SC-011): la barra queda fija arriba,
 * con una sombra dura que aparece solo después de bajar, y ningún destino de ancla queda tapado.
 * La línea de 1,5 px bajo la barra es del mockup y está siempre.
 */
async function esperarQuieto(page: Page): Promise<void> {
  await page.waitForFunction(
    () =>
      new Promise<boolean>((ok) => {
        const y = window.scrollY;
        setTimeout(() => ok(window.scrollY === y), 200);
      }),
  );
}

async function sombra(page: Page): Promise<string> {
  return page.locator('header.barra').evaluate((el) => getComputedStyle(el).boxShadow);
}

async function pulsarContacto(page: Page): Promise<void> {
  const enEscritorio = await page.locator('.barra__menu').isVisible();
  if (!enEscritorio) await page.locator('.barra__inicio').click();
  const menu = enEscritorio ? page.locator('.barra__menu') : page.locator('#menu-movil');
  await menu.getByRole('link', { name: /Contacto|Contact/ }).click();
}

async function destinoVisible(page: Page, selector: string): Promise<void> {
  await esperarQuieto(page);
  const alto = await altoBarra(page);
  const caja = await page.locator(selector).boundingBox();
  expect(caja, `no existe ${selector}`).not.toBeNull();
  expect(caja!.y, `${selector} queda bajo la barra`).toBeGreaterThanOrEqual(alto - 1);
}

test.describe('Barra fija', () => {
  for (const ruta of RUTAS) {
    test(`sigue arriba al bajar y muestra su sombra solo después de bajar: ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      await expect(page.locator('html')).not.toHaveAttribute('data-desplazado', /.*/);
      expect(await sombra(page)).toBe('none');
      for (const dy of [300, 900, 1500]) {
        await page.mouse.wheel(0, dy);
        await esperarQuieto(page);
        const caja = await page.locator('header.barra').boundingBox();
        expect(Math.abs(caja!.y)).toBeLessThanOrEqual(1);
      }
      await expect(page.locator('html')).toHaveAttribute('data-desplazado', /.*/);
      const s = await sombra(page);
      expect(s).not.toBe('none');
      // Sombra dura: el radio de difuminado es 0 (constitución I).
      expect(s).toMatch(/\b0px 0px$|\s0px\s0px\s*$/);
    });
  }
});

test.describe('Anclas bajo la barra fija', () => {
  test('"Contacto" del menú deja visible el pie', async ({ page }) => {
    await page.goto('/proyectos/');
    await pulsarContacto(page);
    await destinoVisible(page, '#contacto');
  });

  test('"Ver proyectos" del héroe deja visible el título de Proyectos recientes', async ({ page }) => {
    await page.goto('/');
    await page.locator('.hero__botones').getByRole('link', { name: /Ver proyectos/ }).click();
    await destinoVisible(page, '#recientes-titulo');
  });

  test('"ver ↓" del técnico deja visible 02 · RESULTADOS', async ({ page }) => {
    await page.goto(`/proyectos/${SLUG_PROYECTO}/tecnico/`);
    await page.locator('.ficha').getByRole('link', { name: 'ver ↓' }).click();
    await destinoVisible(page, '#resultados');
  });

  test('un ancla abierta desde otra página (/#recientes-titulo) no queda tapada', async ({ page }) => {
    await page.goto('/#recientes-titulo');
    await destinoVisible(page, '#recientes-titulo');
  });

  test('con el menú móvil abierto después de bajar, todos sus enlaces se ven', async ({ page }, info) => {
    test.skip(info.project.name !== 'movil');
    await page.goto('/');
    await page.mouse.wheel(0, 1200);
    await esperarQuieto(page);
    await page.locator('.barra__inicio').click();
    for (const enlace of await page.locator('#menu-movil a').all()) await expect(enlace).toBeInViewport();
  });
});
