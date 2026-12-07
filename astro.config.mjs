// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://josesalas98.github.io',
  // GitHub Pages publica el repositorio js_portfolio en /js_portfolio/; en local y en las pruebas
  // el sitio vive en la raíz. El workflow de despliegue (y `npm run build:pages`) fija BASE_PATH.
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  // Fuentes del brief, descargadas al construir y servidas desde el propio sitio. Astro genera
  // respaldos con métricas equivalentes, así el texto no salta al cargar (CLS) y no hay
  // peticiones a Google desde el navegador.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Roboto',
      cssVariable: '--f-titulos',
      weights: ['700', '800', '900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--f-texto',
      weights: ['400', '500', '600', '700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Anonymous Pro',
      cssVariable: '--f-consola',
      weights: ['400', '700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
  ],
});
