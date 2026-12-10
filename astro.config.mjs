// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Site de usuário do GitHub Pages: servido na raiz, sem "base".
export default defineConfig({
  site: 'https://b4el.github.io',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  build: { inlineStylesheets: 'always' },
});
