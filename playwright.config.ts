import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  // Las maquetas de la revisión 2 ya están aprobadas y el generador sobrescribe sus PNG: solo corre
  // si se pide con MAQUETAS=1.
  testIgnore: process.env.MAQUETAS ? [] : ['**/maquetas-revision2.spec.ts'],
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4322',
    trace: 'retain-on-failure',
    // Movimiento reducido por defecto: las pruebas de maquetación miden sin la entrada ni el
    // parallax de profundidad.ts. Las de animación piden 'no-preference' de forma explícita.
    contextOptions: { reducedMotion: 'reduce' },
  },
  // Puerto 4322 para no chocar con `astro dev` (4321). Sirve el dist/ recién construido.
  webServer: {
    command: 'npx astro preview --port 4322 --host 127.0.0.1 --ignore-lock',
    url: 'http://127.0.0.1:4322/',
    reuseExistingServer: false,
  },
  projects: [
    {
      name: 'escritorio',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'movil',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
});
