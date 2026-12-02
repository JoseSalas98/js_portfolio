import type { Page } from '@playwright/test';

/** Proyecto real que recorren las pruebas (el sitio ya no tiene proyecto de ejemplo). */
export const SLUG_PROYECTO = 'demand-driven-replenishment';

export const RUTAS_ES = [
  '/',
  '/proyectos/',
  `/proyectos/${SLUG_PROYECTO}/`,
  `/proyectos/${SLUG_PROYECTO}/tecnico/`,
  '/mi-historia/',
];

export const RUTAS_EN = RUTAS_ES.map((r) => (r === '/' ? '/en/' : `/en${r}`));

export const RUTAS = [...RUTAS_ES, ...RUTAS_EN];

/** true si la página no tiene desplazamiento horizontal. */
export async function sinScrollHorizontal(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}

/** Textos visibles con tamaño de letra menor que `px`. */
export async function textosMenoresDe(page: Page, px: number): Promise<string[]> {
  return page.evaluate((limite) => {
    const encontrados: string[] = [];
    const recorrer = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (recorrer.nextNode()) {
      const nodo = recorrer.currentNode;
      const texto = nodo.textContent?.trim();
      const el = nodo.parentElement;
      if (!texto || !el) continue;
      const estilo = getComputedStyle(el);
      const caja = el.getBoundingClientRect();
      const visible = estilo.visibility !== 'hidden' && estilo.display !== 'none' && caja.width > 1 && caja.height > 1;
      if (!visible || el.closest('.solo-lectores, [aria-hidden="true"]')) continue;
      if (parseFloat(estilo.fontSize) < limite) encontrados.push(`${texto.slice(0, 40)} (${estilo.fontSize})`);
    }
    return encontrados;
  }, px);
}

/** Elementos interactivos visibles con caja menor que `px` en alto o ancho. */
export async function objetivosPequenos(page: Page, px: number): Promise<string[]> {
  return page.evaluate((limite) => {
    const resultado: string[] = [];
    document.querySelectorAll<HTMLElement>('a[href], button, select, summary').forEach((el) => {
      const caja = el.getBoundingClientRect();
      const estilo = getComputedStyle(el);
      if (caja.width === 0 || estilo.visibility === 'hidden' || el.closest('.solo-lectores, .saltar')) return;
      if (caja.width < limite || caja.height < limite) {
        resultado.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(caja.width)}×${Math.round(caja.height)}`);
      }
    });
    return resultado;
  }, px);
}
