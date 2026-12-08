import { expect, test } from '@playwright/test';

test.describe('Mi historia (US5)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('cabecera con perfil, CV, LinkedIn y nota', async ({ page }) => {
    await page.goto('/mi-historia/');
    await expect(page.locator('.ruta')).toContainText('mi historia');
    await expect(page.getByText('# keep calm and ask why.').first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Mi historia' })).toBeVisible();
    const perfil = page.locator('.perfil');
    for (const r of ['BASE', 'FORMACIÓN', 'FOCO', 'IDIOMAS']) await expect(perfil).toContainText(r);
    await expect(perfil.getByRole('link', { name: 'Descargar CV ↓' })).toHaveAttribute('href', '/descargas/cv-es.pdf');
    await expect(perfil.getByRole('link', { name: /LinkedIn/ })).toBeVisible();
    await expect(page.locator('.nota')).toBeVisible();
    await expect(page.locator('.barra__menu a[aria-current="page"]')).toHaveText('Mi historia');
    await expect(page.getByText('ABRE EN EL CAPÍTULO DEL CAMBIO')).toHaveCount(0);
    await expect(page.locator('[data-principio]')).toHaveCount(3);
  });

  test('abre en el capítulo 01 y se navega con clic y teclado', async ({ page }) => {
    await page.goto('/mi-historia/');
    const lomos = page.getByRole('tab');
    const visible = page.locator('[data-panel]:not([hidden])');
    await expect(lomos).toHaveCount(5);
    await expect(lomos.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(visible).toHaveCount(1);
    await expect(visible).toContainText('capitulo_01.vhs');

    await lomos.nth(2).click();
    await expect(visible).toContainText('capitulo_03.vhs');
    await lomos.nth(1).focus();
    await page.keyboard.press('End');
    await expect(lomos.nth(4)).toBeFocused();
    await expect(visible).toContainText('capitulo_05.vhs');
    await page.keyboard.press('ArrowUp');
    await expect(lomos.nth(3)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(lomos.nth(0)).toHaveAttribute('aria-selected', 'true');
  });

  test('el reproductor lleva solo el video y un título pequeño (revisión 2, FR-027)', async ({ page }) => {
    await page.goto('/mi-historia/');
    const visible = page.locator('[data-panel]:not([hidden])');
    const titulo = visible.locator('.panel__titulo');
    await expect(titulo).toHaveText('Quién soy');
    expect(parseFloat(await titulo.evaluate((e) => getComputedStyle(e).fontSize))).toBeLessThanOrEqual(16);
    await expect(page.locator('.panel__cuerpo, .panel__aprendizaje, [data-capitulo-contador], [data-capitulo-prev], [data-capitulo-next]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Capítulo (anterior|siguiente)/ })).toHaveCount(0);
  });

  test('a 1440 px, la columna de lomos mide lo mismo que el reproductor (FR-028a)', async ({ page }) => {
    await page.goto('/mi-historia/');
    const alto = (s: string) => page.locator(s).first().evaluate((e) => e.getBoundingClientRect());
    const columna = await alto('.videoteca__columna');
    const panel = await alto('[data-panel]:not([hidden])');
    expect(Math.abs(columna.height - panel.height)).toBeLessThanOrEqual(2);
    const lomos = await alto('.lomos');
    expect(Math.abs(lomos.bottom - panel.bottom)).toBeLessThanOrEqual(2);
  });

  test('un enlace a #capitulo-02 abre el capítulo 02', async ({ page }) => {
    await page.goto('/mi-historia/#capitulo-02');
    await expect(page.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('[data-panel]:not([hidden])')).toContainText('capitulo_02.vhs');
    await page.evaluate(() => (location.hash = '#capitulo-04'));
    await expect(page.getByRole('tab').nth(3)).toHaveAttribute('aria-selected', 'true');
  });

  test('sin JavaScript se ven los 5 capítulos', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/mi-historia/');
    await expect(page.locator('[data-panel]:visible')).toHaveCount(5);
    await ctx.close();
  });
  test('cambiar de cinta detiene el video que sonaba', async ({ page }) => {
    await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>video</p>' }));
    await page.goto('/mi-historia/');
    const visible = () => page.locator('[data-panel]:not([hidden])');
    const reproducir = async () => {
      await visible().locator('[data-video-boton]').click();
      await expect(visible().locator('iframe')).toHaveCount(1);
    };
    const sinVideos = () => expect(page.locator('[data-panel] iframe')).toHaveCount(0);

    await reproducir();
    await page.getByRole('tab').nth(1).click();
    await sinVideos();

    await reproducir();
    await page.getByRole('tab').last().click();
    await sinVideos();

    // La cinta detenida se puede volver a reproducir.
    await reproducir();
  });
});
