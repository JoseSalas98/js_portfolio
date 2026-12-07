import { expect, test } from '@playwright/test';

test.describe('Inicio (US1)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio', 'escenarios de escritorio'));

  test('muestra quién es José sin interactuar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header.barra')).toBeVisible();
    const consola = page.locator('.consola');
    await expect(consola).toContainText('keep_calm.exe');
    await expect(consola).toContainText('> assert understood(problem)');
    await expect(consola).toContainText('# Keep calm and ask why.');
    await expect(consola.locator('mark', { hasText: 'why' })).toHaveCount(1);
    await expect(page.locator('.hero__nombre')).toContainText('José Salas');
    await expect(page.locator('.hero__nombre')).toContainText('Científico de datos · ML / AI Engineer');
    await expect(page.locator('.hero__especialidad')).toContainText('decoración de oficina');
    await expect(page.locator('.hero__trayectoria')).toContainText('6 años con datos');
    // Botón principal hacia los proyectos; el CV queda como secundario.
    await expect(page.locator('.hero__botones a').first()).toHaveText('Ver proyectos ↓');
    await expect(page.locator('.hero__botones a').first()).toHaveAttribute('href', '#recientes-titulo');
    // La barra de estado de keep_calm.exe solo dice "Listo." (sin ciudad ni hora).
    await expect(consola.locator('.consola__estado')).toHaveText('Listo.');
    await expect(page.getByRole('link', { name: 'Descargar CV ↓' })).toHaveAttribute('href', '/descargas/cv-es.pdf');
  });

  test('Contacto del menú baja al pie sin cambiar de página', async ({ page }) => {
    await page.goto('/');
    await page.locator('.barra__menu').getByRole('link', { name: 'Contacto' }).click();
    await expect(page).toHaveURL(/\/#contacto$/);
    await expect(page.locator('#contacto')).toBeInViewport();
  });

  test('la TV no carga YouTube antes del clic', async ({ page }) => {
    const peticiones: string[] = [];
    page.on('request', (r) => {
      if (/youtube|ytimg/.test(r.url())) peticiones.push(r.url());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.tv iframe')).toHaveCount(0);
    await expect(page.locator('.tv')).toContainText('▶ Reproducir con sonido');
    await expect(page.locator('.tv__subtitulo')).toBeVisible();
    expect(peticiones).toEqual([]);
  });

  test('proyectos recientes y Ver todos', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.recientes')).toContainText('PROYECTOS RECIENTES');
    await expect(page.locator('#recientes-titulo')).toHaveText('Proyectos que pueden cambiar una decisión');
    await expect(page.locator('.recientes')).not.toContainText('Cada proyecto tiene dos versiones');
    await expect(page.locator('[data-tarjeta]').first()).toContainText('Resultado:');
    await page.getByRole('link', { name: 'Ver todos →' }).click();
    await expect(page).toHaveURL(/\/proyectos\/$/);
  });

  test('pie de contacto completo', async ({ page }) => {
    await page.goto('/');
    const pie = page.locator('#contacto');
    await expect(pie.locator('h2')).toHaveText('¿Qué decisión necesitas tomar con datos?');
    await expect(pie.getByRole('link', { name: /Escríbeme/ })).toHaveAttribute('href', 'mailto:josesalasbolivar98@gmail.com');
    for (const titulo of ['REDES', 'DESCARGAS']) await expect(pie).toContainText(titulo);
    // Sin bloque "Dónde estoy" ni reloj.
    await expect(pie).not.toContainText('DÓNDE ESTOY');
    await expect(pie.locator('time[data-hora-local]')).toHaveCount(0);
    await expect(pie).toContainText('volver arriba ↑');
  });
});

test.describe('Héroe sin enlace "Contacto" (revisión 2, FR-006)', () => {
  for (const ruta of ['/', '/en/']) {
    test(`botones del héroe: Ver proyectos (primario) y Descargar CV, sin #contacto: ${ruta}`, async ({ page }) => {
      await page.goto(ruta);
      const botones = page.locator('.hero__botones');
      await expect(botones.locator('a.boton--primario')).toHaveCount(1);
      await expect(botones.locator('a.boton--primario')).toHaveAttribute('href', /#recientes-titulo$/);
      await expect(botones.locator('a[download]')).toHaveCount(1);
      await expect(page.locator('.hero a[href$="#contacto"]')).toHaveCount(0);
    });
  }
});

test.describe('Aviso de desplazamiento (revisión 2, FR-009)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  test('más visible, rebota sin movimiento reducido y se oculta al bajar', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const aviso = page.locator('.hero__mas');
    await expect(aviso).toBeVisible();
    expect(parseFloat(await aviso.evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(18);
    expect(await aviso.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
    await page.mouse.wheel(0, 300);
    await expect(aviso).toBeHidden();
  });

  test('sin animación con movimiento reducido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await page.locator('.hero__mas').evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test('si la página carga ya desplazada (enlace con ancla), el aviso no aparece', async ({ page }) => {
    await page.goto('/#recientes-titulo');
    await page.waitForLoadState('load');
    await page.waitForFunction(() => window.scrollY > 0);
    await expect(page.locator('.hero__mas')).toBeHidden();
  });
});

test.describe('Tarjetas "Próximamente" (revisión 2, FR-059)', () => {
  for (const [ruta, texto] of [['/', 'Próximamente'], ['/en/', 'Coming soon']]) {
    test(`con 1 proyecto, 2 casillas decorativas en el inicio (${ruta})`, async ({ page }, info) => {
      await page.goto(ruta);
      const vacias = page.locator('[data-cuadricula] .tarjeta-vacia');
      await expect(vacias).toHaveCount(2);
      if (info.project.name === 'movil') {
        await expect(vacias.first()).toBeHidden();
        return;
      }
      for (const v of await vacias.all()) {
        await expect(v).toHaveText(texto);
        await expect(v).toHaveAttribute('aria-hidden', 'true');
        await expect(v.locator('a, button, [tabindex]')).toHaveCount(0);
        expect(await v.evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe('dashed');
      }
    });
  }
});
