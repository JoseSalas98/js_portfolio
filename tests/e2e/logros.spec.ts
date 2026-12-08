import { expect, test } from '@playwright/test';

/**
 * logros.txt se lee de entrada, sin escritura letra por letra (retirada por decisión de José el
 * 2026-12-08: el texto se quedaba en blanco mientras se escribía). La entrada y el parallax de
 * profundidad.ts siguen; la consola keep_calm.exe conserva su escritura.
 */
for (const movimiento of ['no-preference', 'reduce'] as const) {
  test(`logros.txt completo y legible desde el inicio (${movimiento})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: movimiento });
    await page.goto('/');
    const logros = page.locator('.hero__trayectoria');
    await expect(logros).toContainText('NLP con Azure OpenAI');
    await expect(logros).not.toHaveAttribute('data-escribir', /.*/);
    await expect(page.locator('.hero__copia')).toHaveCount(0);
    // Lo que ya está escrito no se vuelve a borrar: el texto nunca queda transparente.
    for (let i = 0; i < 6; i++) {
      const color = await logros.locator('.hero__logro').first().evaluate((el) => getComputedStyle(el).color);
      expect(color).not.toBe('rgba(0, 0, 0, 0)');
      await page.waitForTimeout(500);
    }
    // La consola sigue escribiéndose cuando se permite el movimiento.
    const animaciones = await page.locator('[data-consola] .escribir--2').evaluate((el) => el.getAnimations().length);
    if (movimiento === 'reduce') expect(animaciones).toBe(0);
  });
}
