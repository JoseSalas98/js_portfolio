import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { RUTAS } from './utilidades';
import { fijarTema } from './utilidades-revision2';

test.describe('Accesibilidad WCAG 2.1 AA (axe)', () => {
  for (const ruta of RUTAS) for (const modo of ['claro', 'oscuro'] as const) {
    test(`${ruta} (${modo})`, async ({ page }) => {
      await fijarTema(page, modo);
      // El contraste se mide en el estado final: sin la aparición a mitad de transición (profundidad.ts).
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(ruta);
      await page.evaluate(() => document.fonts.ready);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const resumen = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
      expect(resumen).toEqual([]);
    });
  }

  test('recorrido con teclado por el inicio', async ({ page }, info) => {
    test.skip(info.project.name !== 'escritorio');
    await page.goto('/');
    const visitados: string[] = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const datos = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const estilo = getComputedStyle(el);
        return {
          clave: el.matches('[data-sonido-toggle]') ? 'sonido'
            : el.closest('.barra__idiomas') ? 'idioma'
            : el.matches('.hero a[download]') ? 'cv'
            : el.matches('.hero__botones a.boton--primario') ? 'proyectos'
            : el.closest('.tv') ? 'tv'
            : el.closest('[data-tarjeta]') ? 'tarjeta'
            : 'otro',
          foco: estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0,
        };
      });
      if (!datos) continue;
      expect(datos.foco, `foco visible en ${datos.clave}`).toBe(true);
      visitados.push(datos.clave);
    }
    for (const c of ['sonido', 'idioma', 'proyectos', 'cv', 'tv', 'tarjeta']) expect(visitados).toContain(c);
  });
});
