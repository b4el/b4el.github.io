// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Site de usuário do GitHub Pages: servido na raiz, sem "base".
export default defineConfig({
  site: 'https://b4el.github.io',
  // Português em "/" (sem prefixo) e inglês em "/en/".
  i18n: {
    locales: ['pt', 'en'],
    defaultLocale: 'pt',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  build: { inlineStylesheets: 'always' },
});
