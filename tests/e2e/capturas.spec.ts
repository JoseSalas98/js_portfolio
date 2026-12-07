import { test } from '@playwright/test';
import { fijarTema } from './utilidades-revision2';

/**
 * Capturas de página completa a 1440 px para comparar con kit-portafolio/mockups/ y con las
 * maquetas de la revisión 2 (npm run capturas), en modo claro y oscuro (T110).
 * Mientras no exista el modo oscuro, las dos capturas salen iguales.
 */
const PAGINAS = [
  ['/', '1-landing'],
  ['/proyectos/', '2-proyectos-indice'],
  ['/proyectos/demand-driven-replenishment/', '3-proyecto-resumen-general'],
  ['/proyectos/demand-driven-replenishment/tecnico/', '4-proyecto-resumen-tecnico'],
  ['/mi-historia/', '5-mi-historia'],
] as const;
const MODOS = ['claro', 'oscuro'] as const;

test.describe('Capturas para revisión @capturas', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));
  for (const modo of MODOS) {
    for (const [ruta, nombre] of PAGINAS) {
      test(`${nombre} (${modo})`, async ({ page }) => {
        await fijarTema(page, modo);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(ruta);
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `tests/capturas/${nombre}-${modo}.png`, fullPage: true });
      });
    }
  }
});
