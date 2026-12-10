import type { Page } from '@playwright/test';

export const LARGURAS = [1440, 960, 390] as const;
export const TEMAS = ['escuro', 'claro'] as const;
export type Tema = (typeof TEMAS)[number];

/** Abre a página já no tema pedido (via localStorage, como um visitante que escolheu). */
export async function abrir(page: Page, largura: number, tema: Tema, altura = 900) {
  await page.setViewportSize({ width: largura, height: altura });
  await page.addInitScript((t) => localStorage.setItem('tema', t), tema);
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
}

/** Desliga animações para prints estáveis (o texto digitando aparece inteiro). */
export async function congelarAnimacoes(page: Page) {
  await page.addStyleTag({
    content: `*,*::before,*::after{animation:none!important;transition:none!important}
      .digitando .letra{opacity:1!important} .xp{display:none!important}`,
  });
}

/** Espera as islands React indicadas terminarem de hidratar (Astro remove o atributo "ssr"). */
export async function esperarIslands(page: Page, componentes: string[]) {
  for (const nome of componentes) {
    await page.waitForSelector(`astro-island[component-url*="${nome}"]:not([ssr])`, { state: 'attached' });
  }
}
