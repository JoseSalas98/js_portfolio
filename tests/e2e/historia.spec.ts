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

  test('abre en el capítulo 01 y se navega con clic, botones y teclado', async ({ page }) => {
    await page.goto('/mi-historia/');
    const lomos = page.getByRole('tab');
    const visible = page.locator('[data-panel]:not([hidden])');
    await expect(lomos).toHaveCount(5);
    await expect(lomos.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(visible).toHaveCount(1);
    await expect(visible).toContainText('capitulo_01.vhs');
    await expect(visible.locator('[data-capitulo-contador]')).toHaveText('01 / 05');

    await lomos.nth(2).click();
    await expect(visible.locator('[data-capitulo-contador]')).toHaveText('03 / 05');
    await lomos.nth(0).click();
    await expect(visible.locator('[data-capitulo-contador]')).toHaveText('01 / 05');
    await expect(visible.locator('[data-capitulo-prev]')).toBeDisabled();
    await visible.locator('[data-capitulo-next]').click();
    await expect(visible.locator('[data-capitulo-contador]')).toHaveText('02 / 05');

    await lomos.nth(1).focus();
    await page.keyboard.press('End');
    await expect(lomos.nth(4)).toBeFocused();
    await expect(visible.locator('[data-capitulo-contador]')).toHaveText('05 / 05');
    await expect(visible.locator('[data-capitulo-next]')).toBeDisabled();
    await page.keyboard.press('ArrowUp');
    await expect(lomos.nth(3)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(lomos.nth(0)).toHaveAttribute('aria-selected', 'true');
  });

  test('sin JavaScript se ven los 5 capítulos', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/mi-historia/');
    await expect(page.locator('[data-panel]:visible')).toHaveCount(5);
    await ctx.close();
  });
  test('cambiar de cinta detiene el video que sonaba (lomo, siguiente y anterior)', async ({ page }) => {
    await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>video</p>' }));
    await page.goto('/mi-historia/');
    const visible = () => page.locator('[data-panel]:not([hidden])');
    const reproducir = async () => {
      await visible().locator('[data-video-boton]').click();
      await expect(visible().locator('iframe')).toHaveCount(1);
    };
    const sinVideos = () => expect(page.locator('[data-panel] iframe')).toHaveCount(0);

    await reproducir();
    await visible().getByRole('button', { name: /Capítulo siguiente/ }).click();
    await sinVideos();

    await reproducir();
    await visible().getByRole('button', { name: /Capítulo anterior/ }).click();
    await sinVideos();

    await reproducir();
    await page.getByRole('tab').last().click();
    await sinVideos();

    // La cinta detenida se puede volver a reproducir.
    await reproducir();
  });
});
