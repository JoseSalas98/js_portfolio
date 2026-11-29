import { expect, test } from '@playwright/test';
import { RUTAS_ES, SLUG_EJEMPLO } from './utilidades';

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

  test('el selector de versión se queda en /en/ y un campo sin traducción cae al español', async ({ page }) => {
    await page.goto(`/en/proyectos/${SLUG_EJEMPLO}/`);
    await expect(page.locator('.version__pastilla').getByRole('link', { name: 'Technical summary' })).toHaveAttribute('href', `/en/proyectos/${SLUG_EJEMPLO}/tecnico/`);
    await expect(page.locator('h1')).toHaveText('Store demand forecasting');
    await expect(page.locator('.nota')).toContainText('Proyecto de ejemplo con datos sintéticos');
    await expect(page.locator('.ficha')).toContainText('September · 2025');
  });
});
