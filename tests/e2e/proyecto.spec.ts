import { expect, test } from '@playwright/test';
import { SLUG_PROYECTO } from './utilidades';

/**
 * US2: explorar un proyecto en dos niveles (FR-012, FR-013, FR-016 a FR-025). Recorre el
 * proyecto publicado. Las reglas con 7 proyectos están en proyecto-condicionales.spec.ts.
 */
const GENERAL = `/proyectos/${SLUG_PROYECTO}/`;
const TECNICO = `/proyectos/${SLUG_PROYECTO}/tecnico/`;

test.describe('Tarjeta → páginas del proyecto', () => {
  test('el play y "Resumen general" llevan al general; "Resumen técnico" al técnico, sin video en la tarjeta', async ({ page }) => {
    await page.goto('/proyectos/');
    const tarjeta = page.locator('article.tarjeta').first();
    await expect(tarjeta.locator('iframe')).toHaveCount(0);
    await expect(tarjeta.locator('a.tarjeta__miniatura')).toHaveAttribute('href', GENERAL);
    await expect(tarjeta.locator('.tarjeta__botones').getByRole('link', { name: 'Resumen general' })).toHaveAttribute('href', GENERAL);
    await expect(tarjeta.locator('.tarjeta__botones').getByRole('link', { name: 'Resumen técnico' })).toHaveAttribute('href', TECNICO);
    await tarjeta.locator('a.tarjeta__miniatura').click();
    await expect(page).toHaveURL(new RegExp(`${GENERAL}$`));
  });
});

test.describe('Selector de versión', () => {
  test('alterna general ↔ técnico conservando el proyecto', async ({ page }) => {
    await page.goto(GENERAL);
    const selector = page.locator('[data-selector-version]');
    await expect(selector.getByRole('link', { name: 'Resumen general' })).toHaveAttribute('aria-current', 'page');
    await selector.getByRole('link', { name: 'Resumen técnico' }).click();
    await expect(page).toHaveURL(new RegExp(`${TECNICO}$`));
    await expect(page.locator('[data-selector-version]').getByRole('link', { name: 'Resumen técnico' })).toHaveAttribute('aria-current', 'page');
    await page.locator('[data-selector-version]').getByRole('link', { name: 'Resumen general' }).click();
    await expect(page).toHaveURL(new RegExp(`${GENERAL}$`));
  });
});

test.describe('Resumen general', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(GENERAL);
  });

  test('cabecera: ruta, año · tipo, nombre, intro, resultado, ficha.txt, GitHub y nota de alcance', async ({ page }) => {
    const cabecera = page.locator('section.cabecera');
    await expect(cabecera.locator('nav.ruta')).toBeVisible();
    await expect(cabecera.locator('.cabecera__tipo')).toHaveText(/^\d{4} · .+/);
    await expect(cabecera.getByRole('heading', { level: 1 })).not.toBeEmpty();
    await expect(cabecera.locator('.cabecera__intro')).not.toBeEmpty();
    await expect(cabecera.locator('.cabecera__resultado')).toContainText('Resultado');
    const ficha = cabecera.locator('.ficha');
    await expect(ficha.locator('.ventana__archivo')).toHaveText('ficha.txt');
    for (const fila of ['ROL', 'DATOS', 'STACK', 'FECHA']) await expect(ficha.locator('dt', { hasText: fila })).toHaveCount(1);
    await expect(ficha.getByRole('link', { name: /GitHub/ })).toBeVisible();
    await expect(cabecera.locator('p.nota')).not.toBeEmpty();
  });

  test('01 · EL PROBLEMA: el_problema.avi sin reproductor hasta el clic', async ({ page }) => {
    const problema = page.locator('section.problema');
    await expect(problema.locator('.ventana__archivo')).toHaveText('el_problema.avi');
    await expect(problema.locator('iframe')).toHaveCount(0);
    await expect(problema.locator('[data-video-boton]')).toBeVisible();
  });

  test('02 · EL CAMINO: etapas numeradas y completas, sin estados de avance', async ({ page }) => {
    const camino = page.locator('section.camino');
    await expect(camino.locator('.etiqueta-seccion')).toHaveText(/EL CAMINO/);
    const etapas = camino.locator('li.etapa');
    const n = await etapas.count();
    expect(n).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < n; i++) {
      await expect(etapas.nth(i).locator('.etapa__numero')).toHaveText(String(i + 1).padStart(2, '0'));
    }
    await expect(camino).not.toContainText(/pendiente|en curso/i);
  });
});

test.describe('Resumen técnico', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(TECNICO);
  });

  test('ficha con fila RESULTADO y "ver ↓" que baja a 02 · RESULTADOS', async ({ page }) => {
    const ficha = page.locator('.ficha');
    await expect(ficha.locator('dt', { hasText: 'RESULTADO' })).toHaveCount(1);
    await ficha.getByRole('link', { name: 'ver ↓' }).click();
    await expect(page).toHaveURL(/#resultados$/);
    await expect(page.locator('#resultados')).toBeInViewport();
  });

  test('01 · EL PROCESO: etapas con decisión y dato clave; cada figura en una ventana con nombre y alt', async ({ page }) => {
    const etapas = page.locator('li.tetapa');
    expect(await etapas.count()).toBeGreaterThanOrEqual(2);
    for (const etapa of await etapas.all()) {
      await expect(etapa.locator('.tetapa__decision')).not.toBeEmpty();
      await expect(etapa.locator('.tetapa__dato')).not.toBeEmpty();
    }
    const figuras = page.locator('figure.figura');
    for (const figura of await figuras.all()) {
      await expect(figura.locator('.ventana__archivo')).not.toBeEmpty();
      await expect(figura.locator('img')).toHaveAttribute('alt', /\S/);
    }
  });

  test('02 · RESULTADOS en resultados.txt y 03 · LÍMITES con exactamente 3 tarjetas', async ({ page }) => {
    await expect(page.locator('#resultados .ventana__archivo')).toHaveText('resultados.txt');
    await expect(page.locator('#resultados .resultados__metrica')).toBeVisible();
    await expect(page.locator('#resultados .resultados__decision')).toBeVisible();
    await expect(page.locator('section.limites li.limite')).toHaveCount(3);
  });

  test('con un solo proyecto no hay enlaces anterior/siguiente vacíos ni rotos', async ({ page }) => {
    await expect(page.locator('[data-nav-anterior], [data-nav-siguiente]')).toHaveCount(0);
    await expect(page.locator('a[href=""], a:not([href])')).toHaveCount(0);
  });
});
