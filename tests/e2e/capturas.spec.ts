import { test } from '@playwright/test';

/** Capturas de página completa a 1440 px para comparar con kit-portafolio/mockups/ (npm run capturas). */
const PAGINAS = [
  ['/', '1-landing'],
  ['/proyectos/', '2-proyectos-indice'],
  ['/proyectos/demand-driven-replenishment/', '3-proyecto-resumen-general'],
  ['/proyectos/demand-driven-replenishment/tecnico/', '4-proyecto-resumen-tecnico'],
  ['/mi-historia/', '5-mi-historia'],
] as const;

test.describe('Capturas para revisión @capturas', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));
  for (const [ruta, nombre] of PAGINAS) {
    test(nombre, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(ruta);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `tests/capturas/${nombre}.png`, fullPage: true });
    });
  }
});
