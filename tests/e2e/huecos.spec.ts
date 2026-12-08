import { test, expect, type Page } from '@playwright/test';

/**
 * Parte medible de SC-010 (revisión 2): sin huecos grandes a 1440 px, según las maquetas aprobadas
 * en kit-portafolio/maquetas-revision-2/.
 */
const caja = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right, width: r.width };
  });

test.describe('Inicio: TV sobre el mueble VHS (FR-058)', () => {
  for (const ruta of ['/', '/en/']) {
    test(`a 1440 px, columnas alineadas y fila de botones centrada (${ruta})`, async ({ page }, info) => {
      test.skip(info.project.name !== 'escritorio');
      await page.goto(ruta);
      await page.evaluate(() => document.fonts.ready);
      const consola = await caja(page, '.hero__izquierda > :first-child');
      const tv = await caja(page, '.tv');
      const logros = await caja(page, '.hero__logros');
      const mueble = await caja(page, '.mueble');
      expect(Math.abs(tv.top - consola.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(mueble.bottom - logros.bottom)).toBeLessThanOrEqual(2);

      const accion = await caja(page, '.hero__accion .hero__botones');
      const contenedor = await caja(page, '.hero__grilla');
      const centro = (c: { left: number; right: number }) => (c.left + c.right) / 2;
      expect(Math.abs(centro(accion) - centro(contenedor))).toBeLessThanOrEqual(2);
      expect(accion.top).toBeGreaterThan(Math.max(logros.bottom, mueble.bottom));
    });
  }

  test('el mueble es decorativo y muestra el título del video', async ({ page }) => {
    await page.goto('/');
    const mueble = page.locator('.mueble');
    await expect(mueble).toHaveAttribute('aria-hidden', 'true');
    await expect(mueble.locator('.casetera__etiqueta')).toHaveText('Soltar para volar');
    await page.goto('/en/');
    await expect(page.locator('.casetera__etiqueta')).toHaveText('Let go and take off');
  });

  // Cajón aprobado el 2026-12-08: dos pilas de 7 cintas (80 y 90) en escritorio, una de 7 en celular.
  for (const [ruta, ochenta, noventa] of [
    ['/', 'Juegos de guerra', 'Hombres de negro'],
    ['/en/', 'WarGames', 'Men in Black'],
  ]) {
    test(`cajón: pilas de cintas apoyadas, proporcionales al casete y sin cintas a medias (${ruta})`, async ({ page }, info) => {
      const movil = info.project.name === 'movil';
      await page.goto(ruta);
      await page.evaluate(() => document.fonts.ready);
      const visibles = movil ? ['.pila--mezcla'] : ['.pila--80', '.pila--90'];
      for (const p of ['.pila--80', '.pila--90', '.pila--mezcla']) {
        await expect(page.locator(`.mueble ${p} .cinta`)).toHaveCount(7);
        if (visibles.includes(p)) await expect(page.locator(`.mueble ${p}`)).toBeVisible();
        else await expect(page.locator(`.mueble ${p}`)).toBeHidden();
      }
      if (!movil) {
        await expect(page.locator('.pila--80')).toContainText(ochenta);
        await expect(page.locator('.pila--90')).toContainText(noventa);
      }
      const datos = await page.evaluate((sel) => {
        const cajon = document.querySelector('.mueble__cajon')!.getBoundingClientRect();
        const casete = document.querySelector('.casetera__casete')!.getBoundingClientRect();
        return sel.map((s) => {
          const pila = document.querySelector(s)!;
          const marco = pila.getBoundingClientRect();
          return [...pila.querySelectorAll<HTMLElement>('.cinta')].map((c) => {
            const r = c.getBoundingClientRect();
            const t = c.querySelector<HTMLElement>('.cinta__titulo')!;
            return {
              dentro: r.top >= marco.top - 0.5 && r.bottom <= marco.bottom + 0.5 && r.left >= marco.left - 5 && r.right <= marco.right + 5,
              fuera: r.right <= marco.left + 0.5 || r.left >= marco.right - 0.5 || r.bottom <= marco.top + 0.5,
              enCajon: r.bottom <= cajon.bottom + 0.5,
              proporcion: r.width / r.height,
              cortado: t.scrollWidth > t.clientWidth + 1,
              ratioCasete: casete.width / casete.height,
            };
          });
        });
      }, visibles);
      for (const pila of datos) {
        const vistas = pila.filter((c) => c.dentro);
        // Cada cinta se ve entera o no se ve: nunca a medias.
        expect(pila.every((c) => c.dentro || c.fuera)).toBe(true);
        // Cuántas caben depende del alto de logros.txt; con los logros actuales, 7 por pila.
        expect(vistas.length).toBeGreaterThanOrEqual(movil ? 7 : 3);
        expect(vistas.every((c) => c.enCajon && !c.cortado)).toBe(true);
        // En escritorio, misma proporción que el casete de la casetera (±10 %).
        if (!movil) for (const c of vistas) expect(Math.abs(c.proporcion / c.ratioCasete - 1)).toBeLessThanOrEqual(0.1);
      }
    });
  }

  test('los carretes giran solo si se permite el movimiento', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    expect(await page.locator('.casetera__carrete').first().evaluate((e) => e.getAnimations().length)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    expect(await page.locator('.casetera__carrete').first().evaluate((e) => e.getAnimations().length)).toBe(0);
  });

  test('a 375 px: texto y logros, luego TV y mueble, luego disponibilidad y botones', async ({ page }, info) => {
    test.skip(info.project.name !== 'movil');
    await page.goto('/');
    const orden = ['.hero__logros', '.tv', '.mueble', '.hero__disponible', '.hero__botones'];
    const tops = [];
    for (const s of orden) tops.push((await caja(page, s)).top);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(375);
  });
});

test.describe('Cabeceras del índice, Mi historia y proyecto (FR-060 a FR-062)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  for (const prefijo of ['', '/en']) {
    test(`índice: ventana de las dos versiones a la derecha del título (${prefijo || '/'})`, async ({ page }) => {
      await page.goto(`${prefijo}/proyectos/`);
      const ventana = page.locator('.indice-cabecera__versiones');
      await expect(ventana).toBeVisible();
      await expect(ventana).toContainText(prefijo ? 'Each project has two versions:' : 'Cada proyecto tiene dos versiones:');
      const contenedor = await caja(page, '.indice-cabecera__fila');
      const v = await caja(page, '.indice-cabecera__versiones');
      expect(v.left).toBeGreaterThan(contenedor.left + contenedor.width / 2);
    });

    for (const [ruta, ventana, fila] of [
      ['/mi-historia/', '.perfil', '.historia-cabecera__fila'],
      ['/proyectos/demand-driven-replenishment/', '.ficha', '.cabecera__fila'],
      ['/proyectos/demand-driven-replenishment/tecnico/', '.ficha', '.cabecera__fila'],
    ]) {
      test(`${ruta}: nota a la derecha del título y ${ventana} a lo ancho, debajo (${prefijo || '/'})`, async ({ page }) => {
        await page.goto(`${prefijo}${ruta}`);
        const f = await caja(page, fila);
        const nota = await caja(page, `${fila} .nota`);
        const v = await caja(page, ventana);
        expect(nota.left).toBeGreaterThan(f.left + f.width / 2);
        expect(Math.abs(v.width - f.width)).toBeLessThanOrEqual(2);
        expect(v.top).toBeGreaterThan(f.bottom);
      });
    }

    test(`resumen general: el video del problema ocupa todo el contenedor (${prefijo || '/'})`, async ({ page }) => {
      await page.goto(`${prefijo}/proyectos/demand-driven-replenishment/`);
      const video = await caja(page, '.problema .ventana-video');
      const fila = await caja(page, '.cabecera__fila');
      expect(Math.abs(video.width - fila.width)).toBeLessThanOrEqual(2);
    });
  }
});
