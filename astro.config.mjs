// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://josesalas98.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
