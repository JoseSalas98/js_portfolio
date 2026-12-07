import type { Page } from '@playwright/test';

/** Ayudantes compartidos por las pruebas de la revisión 2 (T111). */

/** Alto en px de la barra superior. */
export async function altoBarra(page: Page): Promise<number> {
  const caja = await page.locator('header.barra').boundingBox();
  if (!caja) throw new Error('no se encontró header.barra');
  return caja.height;
}

/** Guarda la elección de modo antes de cargar cualquier página (localStorage.tema). */
export async function fijarTema(page: Page, modo: 'claro' | 'oscuro'): Promise<void> {
  await page.addInitScript((m) => {
    try {
      localStorage.setItem('tema', m);
    } catch {
      /* sin almacenamiento: el sitio sigue al sistema */
    }
  }, modo);
}

/**
 * Registra los saltos de diseño desde el inicio de la carga. Llamar antes de `page.goto`;
 * después, `leerCLS(page)` devuelve la suma (sin los que siguen a una interacción).
 */
export async function registrarCLS(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((lista) => {
      for (const e of lista.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
        if (!e.hadRecentInput) w.__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

export async function leerCLS(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __cls: number }).__cls ?? 0);
}

/** Recorre la página hacia abajo con la rueda en pasos de 400 px y devuelve el CLS acumulado. */
export async function medirCLS(page: Page, pasos = 8): Promise<number> {
  for (let i = 0; i < pasos; i++) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(150);
  }
  return leerCLS(page);
}
