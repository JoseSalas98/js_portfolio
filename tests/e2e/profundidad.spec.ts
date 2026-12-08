import { expect, test, type Page } from '@playwright/test';
import { leerCLS, registrarCLS } from './utilidades-revision2';

/**
 * Profundidad al recorrer (revisión 2, US12, FR-073 a FR-077, SC-015). Desde el 2026-12-07 va en
 * todas las páginas y sobre todos los objetos, textos incluidos (decisión de José).
 */
const TECNICO = '/proyectos/demand-driven-replenishment/tecnico/';
const PAGINAS = ['/', '/mi-historia/', '/proyectos/', '/proyectos/demand-driven-replenishment/', TECNICO];
const CON = PAGINAS.flatMap((r) => [r, `/en${r}`]);

/** Desplazamiento vertical máximo (px) de cada capa. */
const desplazamientos = (page: Page) =>
  page.evaluate(() => {
    const max: Record<string, number> = { fondo: 0, medio: 0, texto: 0 };
    for (const el of document.querySelectorAll<HTMLElement>('[data-capa]')) {
      const t = getComputedStyle(el).transform;
      if (t === 'none') continue;
      const y = Math.abs(new DOMMatrix(t).m42);
      max[el.dataset.capa!] = Math.max(max[el.dataset.capa!], y);
    }
    return max;
  });

/** Cuántos elementos están movidos o semitransparentes por el efecto. */
const alterados = (page: Page) =>
  page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLElement>('[data-capa], [data-aparece]')].filter((el) => {
        const e = getComputedStyle(el);
        return e.transform !== 'none' || parseFloat(e.opacity) < 1 || (e.translate !== 'none' && e.translate !== '0px');
      }).length,
  );

/** Capas con transform aplicado. */
const movidos = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('[data-capa]')].filter((el) => getComputedStyle(el).transform !== 'none').length);

async function bajar(page: Page, total: number) {
  for (let y = 0; y < total; y += 200) {
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(150);
}

test.describe('Profundidad al recorrer (US12)', () => {
  test.beforeEach(async ({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

  for (const ruta of CON) {
    test(`capas con profundidad distinta al bajar: ${ruta}`, async ({ page }, info) => {
      const movil = info.project.name === 'movil';
      await page.goto(ruta);
      expect(await movidos(page), 'el primer cuadro queda como la maqueta').toBe(0);
      // Se recorre la página completa: cada capa llega cerca de su tope y el orden queda claro.
      await bajar(page, await page.evaluate(() => document.documentElement.scrollHeight));
      const d = await desplazamientos(page);
      // Topes: 40 / 24 / 8 px, la mitad por debajo de 768 px.
      const escala = movil ? 0.5 : 1;
      expect(d.fondo).toBeLessThanOrEqual(48 * escala);
      expect(d.medio).toBeLessThanOrEqual(32 * escala);
      expect(d.texto).toBeLessThanOrEqual(16 * escala);
      expect(d.medio).toBeGreaterThan(d.texto);
      expect(d.texto).toBeGreaterThan(0);
      // El fondo (aviones) solo existe en el inicio.
      if (ruta === '/' || ruta === '/en/') expect(d.fondo).toBeGreaterThan(d.medio);
    });

    test(`lo visible entra al cargar y lo de abajo aparece al llegar: ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      // Lo que se ve al cargar entra escalonado y queda opaco y en su sitio (unos 1,2 s; margen
      // de 3 s para cuando las pruebas corren en paralelo y la máquina va cargada).
      await expect(page.locator('html')).not.toHaveClass(/entrada/);
      await expect
        .poll(
          () =>
            page.evaluate(() =>
              [...document.querySelectorAll('[data-aparece]')].filter((el) => {
                const r = el.getBoundingClientRect();
                const e = getComputedStyle(el);
                return r.height > 0 && r.top < innerHeight && r.bottom > 0 && (parseFloat(e.opacity) < 1 || el.classList.contains('por-aparecer'));
              }).length,
            ),
          { timeout: 3000 },
        )
        .toBe(0);
      await page.locator('[data-aparece].por-aparecer').first().evaluate((e) => e.setAttribute('data-prueba', 'oculto'));
      const oculto = page.locator('[data-prueba="oculto"]');
      await expect(oculto).toHaveCSS('opacity', '0');
      await oculto.scrollIntoViewIfNeeded();
      await expect(oculto).not.toHaveClass(/por-aparecer/);
      await expect(oculto).toHaveCSS('opacity', '1');
    });
  }

  for (const ruta of PAGINAS) {
    test(`los textos también se mueven y aparecen: ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      // Párrafos y títulos llevan capa y aparición, aunque el componente no los marque.
      expect(await page.locator('main p[data-capa], main h2[data-capa], main h3[data-capa]').count()).toBeGreaterThan(0);
      expect(await page.locator(':is(main, footer.pie) :is(p, h2, h3)[data-aparece]').count()).toBeGreaterThan(0);
      // Ningún objeto se anima dos veces: no hay aparición dentro de otra automática.
      expect(await page.locator('[data-auto-aparece] [data-auto-aparece]').count()).toBe(0);
      await bajar(page, await page.evaluate(() => document.documentElement.scrollHeight));
      const textoMovido = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main :is(p, h2, h3)[data-capa]')].some((el) => getComputedStyle(el).transform !== 'none'),
      );
      expect(textoMovido).toBe(true);
    });
  }

  test('con movimiento reducido todo está quieto y opaco', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const ruta of PAGINAS) {
      await page.goto(ruta);
      await bajar(page, 800);
      expect(await alterados(page)).toBe(0);
    }
  });

  test('si el script no llega, el contenido aparece igual a los 1,5 s', async ({ page }) => {
    await page.route(/profundidad.*\.js|Base\.astro.*\.js/, (r) => r.abort());
    await page.addInitScript(() => document.documentElement.classList.add('entrada'));
    await page.goto('/');
    await expect.poll(() => page.locator('main').evaluate((e) => getComputedStyle(e).opacity), { timeout: 2500 }).toBe('1');
  });

  test('sin JavaScript todo está quieto y opaco', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    for (const ruta of PAGINAS) {
      await page.goto(ruta);
      await page.mouse.wheel(0, 800);
      expect(await alterados(page)).toBe(0);
    }
    await ctx.close();
  });

  for (const ruta of PAGINAS) {
    test(`CLS ≤ 0,1 y sin scroll horizontal al recorrer: ${ruta}`, async ({ page }) => {
      await registrarCLS(page);
      await page.goto(ruta);
      await bajar(page, 2400);
      expect(await leerCLS(page)).toBeLessThanOrEqual(0.1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
    });
  }

  test('al navegar del inicio a Mi historia se vuelve a montar desde cero', async ({ page }, info) => {
    test.skip(info.project.name !== 'escritorio');
    await page.goto('/');
    await bajar(page, 600);
    await page.locator('.barra__menu a').first().click();
    await page.waitForURL(/historia/);
    expect(await page.evaluate(() => document.documentElement.classList.contains('profundidad'))).toBe(true);
    expect(await movidos(page), 'la página nueva empieza sin desplazamientos').toBe(0);
  });
});
