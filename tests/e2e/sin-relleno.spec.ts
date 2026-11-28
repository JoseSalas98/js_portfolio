import { expect, test } from '@playwright/test';
import { RUTAS } from './utilidades';

const LISTA_NEGRA = [/\[MINIATURA DEL VIDEO\]/i, /solo si el proyecto/i, /si aplica/i, /ABRE EN EL CAPÍTULO DEL CAMBIO/i, /SOLO SI EL PROYECTO TIENE HERRAMIENTA/i];
const ARMAZON = /\[[^\]\n]{2,60}\]/; // [Nombre del proyecto], [Etapa 1], [0.00]…
const ESTADOS = /\b(pendiente|en curso)\b/i;

test.describe('Sin texto de relleno del mockup (SC-009)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));
  for (const ruta of RUTAS) {
    test(ruta, async ({ page }) => {
      await page.goto(ruta);
      const texto = await page.locator('body').innerText();
      for (const patron of LISTA_NEGRA) expect(texto, String(patron)).not.toMatch(patron);
      expect(texto.match(ARMAZON)?.[0] ?? null).toBeNull();
      expect(texto.match(ESTADOS)?.[0] ?? null).toBeNull();
    });
  }
});
