import { expect, test } from '@playwright/test';
import { RUTAS_ES, SLUG_PROYECTO } from './utilidades';

test.describe('Inglés y selector de idioma (US8)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  for (const ruta of RUTAS_ES) {
    const en = ruta === '/' ? '/en/' : `/en${ruta}`;
    test(`ES ⇄ EN conserva la ruta: ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', new RegExp(`${en.replace(/\//g, '\\/')}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
      await page.locator('.barra__idiomas').getByRole('link', { name: 'EN' }).click();
      await expect(page).toHaveURL(new RegExp(`${en.replace(/\//g, '\\/')}$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await page.locator('.barra__idiomas').getByRole('link', { name: 'ES' }).click();
      await expect(page).toHaveURL(new RegExp(`${ruta.replace(/\//g, '\\/')}$`));
    });
  }

  test('interfaz en inglés, CV en inglés y menú', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.barra__menu')).toContainText('My story');
    await expect(page.locator('.barra__menu')).toContainText('Projects');
    await expect(page.getByRole('link', { name: 'Download CV ↓' }).first()).toHaveAttribute('href', '/descargas/cv-en.pdf');
    await expect(page.locator('.barra__derecha > [data-sonido-toggle]')).toContainText('Sound: off');
    await expect(page.getByRole('link', { name: 'See all →' })).toHaveAttribute('href', '/en/proyectos/');
  });

  test('la TV en inglés pide subtítulos en inglés', async ({ page }) => {
    await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>video</p>' }));
    await page.goto('/en/');
    await page.locator('.tv').getByRole('button', { name: /Play with sound/ }).click();
    await expect(page.locator('.tv iframe')).toHaveAttribute('src', /cc_lang_pref=en&hl=en/);
  });

  test('el selector de versión se queda en /en/ y el proyecto se lee en inglés', async ({ page }) => {
    await page.goto(`/en/proyectos/${SLUG_PROYECTO}/`);
    await expect(page.locator('.version__pastilla').getByRole('link', { name: 'Technical summary' })).toHaveAttribute('href', `/en/proyectos/${SLUG_PROYECTO}/tecnico/`);
    await expect(page.locator('h1')).toHaveText('Demand Driven Replenishment');
    await expect(page.locator('.cabecera__tipo')).toHaveText('2026 · Solo project · Forecasting');
    await expect(page.locator('.ficha')).toContainText('November · 2026');
  });
});

// Un campo sin `en` cae al español (FR-043). Los fixtures de prueba tienen textos solo en español.
test.describe('Respaldo al español @prueba3', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));
  test('un campo sin traducción se muestra en español en /en/', async ({ page }) => {
    await page.goto('/en/proyectos/p01-ventas-norte/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toHaveText('Proyecto de prueba 1');
    await expect(page.locator('.version__pastilla').getByRole('link', { name: 'Technical summary' })).toBeVisible();
  });
});
