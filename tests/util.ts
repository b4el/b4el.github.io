import type { Page } from '@playwright/test';
import { en } from '../src/data/en';
import { pt } from '../src/data/pt';
import type { Conteudo } from '../src/data/tipos';

export const LARGURAS = [1440, 960, 390] as const;
export const TEMAS = ['escuro', 'claro'] as const;
export type Tema = (typeof TEMAS)[number];

/** As duas versões do site. Os testes usam os textos dos próprios arquivos de dados (nada duplicado). */
export const IDIOMAS_TESTE: readonly { codigo: 'pt' | 'en'; caminho: string; c: Conteudo }[] = [
  { codigo: 'pt', caminho: '/', c: pt },
  { codigo: 'en', caminho: '/en/', c: en },
];

/** Abre a página já no tema pedido (via localStorage, como um visitante que escolheu). */
export async function abrir(page: Page, largura: number, tema: Tema, caminho = '/', altura = 900) {
  await page.setViewportSize({ width: largura, height: altura });
  await page.addInitScript((t) => localStorage.setItem('tema', t), tema);
  await page.goto(caminho);
  await page.evaluate(() => document.fonts.ready);
}

/** Desliga animações para prints estáveis (o texto digitando aparece inteiro). */
export async function congelarAnimacoes(page: Page) {
  await page.addStyleTag({
    content: `*,*::before,*::after{animation:none!important;transition:none!important}
      .digitando .letra,.npc-fala .letra{opacity:1!important} .npc-seta{visibility:visible!important} .xp{display:none!important}`,
  });
}

/** Espera as islands React indicadas terminarem de hidratar (Astro remove o atributo "ssr"). */
export async function esperarIslands(page: Page, componentes: string[]) {
  for (const nome of componentes) {
    await page.waitForSelector(`astro-island[component-url*="${nome}"]:not([ssr])`, { state: 'attached' });
  }
}
