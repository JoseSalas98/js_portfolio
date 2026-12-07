import { expect, test } from '@playwright/test';
import { RUTAS, objetivosPequenos, sinScrollHorizontal, textosMenoresDe } from './utilidades';

test.describe('Versión móvil a 375 px (US7)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'movil'));

  for (const ruta of RUTAS) {
    test(`${ruta}: sin scroll horizontal, texto ≥ 14 px y objetivos ≥ 44 px`, async ({ page }) => {
      await page.goto(ruta);
      expect(await sinScrollHorizontal(page)).toBe(true);
      expect(await textosMenoresDe(page, 14)).toEqual([]);
      expect(await objetivosPequenos(page, 44)).toEqual([]);
    });
  }

  test('inicio: consola encima de la TV y tarjetas en pista de una y media', async ({ page }) => {
    await page.goto('/');
    const consola = await page.locator('.consola').boundingBox();
    const tv = await page.locator('.tv').boundingBox();
    expect(consola!.y + consola!.height).toBeLessThanOrEqual(tv!.y);
    const pista = page.locator('[data-cuadricula], [data-carrusel-pista]').first();
    expect(await pista.evaluate((el) => getComputedStyle(el).scrollSnapType)).toContain('x');
    const ancho = await pista.evaluate((el) => el.clientWidth);
    const tarjeta = (await page.locator('[data-tarjeta]').first().boundingBox())!.width;
    expect(tarjeta / ancho).toBeGreaterThan(0.55);
    expect(tarjeta / ancho).toBeLessThan(0.8);
  });

  test('índice: una sola columna a todo el ancho', async ({ page }) => {
    await page.goto('/proyectos/');
    const columnas = await page.locator('[data-indice-lista]').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columnas).toBe(1);
  });

  test('Mi historia: lista vertical de cintas, sin desplazamiento lateral, encima del reproductor', async ({ page }) => {
    await page.goto('/mi-historia/');
    const lista = page.locator('[data-videoteca]');
    await expect(lista).toHaveAttribute('aria-orientation', 'vertical');
    expect(await lista.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const lomos = page.getByRole('tab');
    const xs = await lomos.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    expect(new Set(xs).size).toBe(1);
    const caja = (await lista.boundingBox())!;
    const panel = (await page.locator('[data-panel]:not([hidden])').boundingBox())!;
    expect(caja.y + caja.height).toBeLessThanOrEqual(panel.y);
    await lomos.nth(0).click();
    await expect(page.locator('[data-panel]:not([hidden])')).toContainText('capitulo_01.vhs');
  });

  test('los botones de las tarjetas no parten palabras', async ({ page }) => {
    for (const ruta of ['/', '/en/']) {
      await page.goto(ruta);
      const partidas = await page.locator('.tarjeta__boton').evaluateAll((botones) =>
        botones.flatMap((b) => {
          // Cada palabra debe caber completa en una línea: su caja no puede ocupar dos renglones.
          const rango = document.createRange();
          const texto = b.textContent ?? '';
          const nodo = [...b.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
          if (!nodo) return [];
          let i = 0;
          const malas: string[] = [];
          for (const palabra of (nodo.textContent ?? '').split(/(\s+)/)) {
            if (palabra.trim()) {
              rango.setStart(nodo, i);
              rango.setEnd(nodo, i + palabra.length);
              if (rango.getClientRects().length > 1) malas.push(`${palabra} (${texto.trim()})`);
            }
            i += palabra.length;
          }
          return malas;
        }),
      );
      expect(partidas, ruta).toEqual([]);
    }
  });

  test('el botón Menú abre el menú con las tres secciones y el sonido', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.barra__menu')).toBeHidden();
    // La barra es una sola fila: el sonido de la barra se oculta y vive en el menú.
    await expect(page.locator('.barra__derecha > [data-sonido-toggle]')).toBeHidden();
    await page.getByRole('button', { name: 'Menú' }).click();
    const menu = page.locator('#menu-movil');
    await expect(menu).toBeVisible();
    for (const n of ['Mi historia', 'Proyectos', 'Contacto']) await expect(menu.getByRole('link', { name: n })).toBeVisible();
    const sonido = menu.locator('[data-sonido-toggle]');
    await expect(sonido).toBeVisible();
    await sonido.click();
    await expect(sonido).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.barra__derecha > [data-sonido-toggle]')).toHaveAttribute('aria-pressed', 'true');
  });
});
