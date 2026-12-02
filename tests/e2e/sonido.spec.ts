import { expect, test } from '@playwright/test';

test.describe('Sonido (US6)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('arranca apagado y no reproduce nada al cargar', async ({ page }) => {
    await page.goto('/');
    const audio = page.locator('audio[data-sonido-ambiente]');
    await expect(audio).toHaveCount(1);
    expect(await audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
    expect(await audio.evaluate((a: HTMLAudioElement) => a.autoplay)).toBe(false);
    const boton = page.locator('.barra__derecha > [data-sonido-toggle]');
    await expect(boton).toHaveAttribute('aria-pressed', 'false');
    await expect(boton).toContainText('Sonido: no');
    // A la vista solo la acción; el estado queda para lectores de pantalla.
    await expect(boton).toHaveText(/Activar sonido/);
    await expect(boton.locator('[data-sonido-estado]')).toHaveClass(/solo-lectores/);
  });

  test('activar conserva el estado al navegar y se reinicia en una visita nueva', async ({ page, browser }) => {
    await page.goto('/');
    const boton = page.locator('.barra__derecha > [data-sonido-toggle]');
    await boton.click();
    await expect(boton).toHaveAttribute('aria-pressed', 'true');
    await expect(boton).toContainText('Sonido: sí');
    await expect(boton).toContainText('Apagar sonido');
    // Navegación interna con ClientRouter (el índice llega en US4; aquí, una tarjeta).
    await page.locator('[data-tarjeta]').first().getByRole('link', { name: 'Resumen general', exact: true }).click();
    await expect(page).toHaveURL(/\/proyectos\/[^/]+\/$/);
    await expect(page.locator('.barra__derecha > [data-sonido-toggle]')).toHaveAttribute('aria-pressed', 'true');
    const guardado = await page.evaluate(() => JSON.parse(sessionStorage.getItem('js:sonido') ?? '{}'));
    expect(guardado.activo).toBe(true);
    await boton.click();
    await expect(page.locator('.barra__derecha > [data-sonido-toggle]')).toHaveAttribute('aria-pressed', 'false');

    const nueva = await browser.newContext();
    const otra = await nueva.newPage();
    await otra.goto('/');
    await expect(otra.locator('.barra__derecha > [data-sonido-toggle]')).toHaveAttribute('aria-pressed', 'false');
    await nueva.close();
  });

  test('reproducir la TV apaga la música', async ({ page }) => {
    await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>video</p>' }));
    await page.goto('/');
    const boton = page.locator('.barra__derecha > [data-sonido-toggle]');
    await boton.click();
    await expect(boton).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.tv').getByRole('button', { name: /Reproducir con sonido/ }).click();
    await expect(page.locator('.tv iframe')).toHaveCount(1);
    await expect(page.locator('.tv iframe')).toHaveAttribute('src', /cc_load_policy=1/);
    await expect(boton).toHaveAttribute('aria-pressed', 'false');
  });

  for (const ruta of ['/mi-historia/', '/proyectos/demand-driven-replenishment/']) {
    test(`reproducir el video de ${ruta} apaga la música`, async ({ page }) => {
      await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>video</p>' }));
      await page.goto(ruta);
      const boton = page.locator('.barra__derecha > [data-sonido-toggle]');
      await boton.click();
      await expect(boton).toHaveAttribute('aria-pressed', 'true');
      const video = page.locator('video-ligero:visible').first();
      await video.locator('[data-video-boton]').click();
      await expect(video.locator('iframe')).toHaveCount(1);
      await expect(boton).toHaveAttribute('aria-pressed', 'false');
    });
  }

  test('con movimiento reducido no hay animaciones', async ({ browser }) => {
    const contexto = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await contexto.newPage();
    await page.goto('/');
    for (const selector of ['.escribir--1', '.escribir--2', '.consola__cursor', '.avion--grande', '.avion--viajero']) {
      const nombre = await page.locator(selector).evaluate((el) => getComputedStyle(el).animationName);
      expect(nombre, selector).toBe('none');
    }
    await expect(page.locator('.consola')).toContainText('# Keep calm and ask why.');
    await contexto.close();
  });
});
