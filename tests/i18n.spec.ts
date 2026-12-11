import { expect, test } from '@playwright/test';
import { en } from '../src/data/en';
import { pt } from '../src/data/pt';
import { abrir, esperarIslands, IDIOMAS_TESTE } from './util';

const BASE = 'https://b4el.github.io';

// Cada página: lang, canonical e hreflang certos, apontando uma para a outra.
for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`[${codigo}] lang, canonical e hreflang`, async ({ page }) => {
    await page.goto(caminho);
    await expect(page.locator('html')).toHaveAttribute('lang', c.meta.lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${BASE}${caminho}`);
    const alternativas = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((ls) => ls.map((l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`).sort());
    expect(alternativas).toEqual([`en ${BASE}/en/`, `pt-BR ${BASE}/`, `x-default ${BASE}/`]);
  });

  test(`[${codigo}] idioma atual marcado com aria-current e destaque que não depende só de cor`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const seletor = page.getByRole('navigation', { name: c.ui.idiomaRotulo });
    const atual = seletor.locator('a[aria-current="page"]');
    await expect(atual).toHaveCount(1);
    await expect(atual).toHaveAttribute('data-idioma', codigo);
    // Além da cor de fundo, o atual tem sublinhado (o outro não)
    const sublinhado = (sel: string) => seletor.locator(sel).evaluate((el) => getComputedStyle(el).textDecorationLine);
    expect(await sublinhado('a[aria-current="page"]')).toContain('underline');
    expect(await sublinhado('a:not([aria-current])')).not.toContain('underline');
    // Rótulos acessíveis no próprio idioma, com lang
    await expect(seletor.getByRole('link', { name: 'Português' })).toHaveAttribute('lang', 'pt-BR');
    await expect(seletor.getByRole('link', { name: 'English' })).toHaveAttribute('lang', 'en');
  });
}

test('desktop: seletor pelo teclado troca de idioma mantendo a âncora (ida e volta)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#jornada');
  await page.getByRole('navigation', { name: pt.ui.idiomaRotulo }).getByRole('link', { name: 'English' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/#jornada$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#jornada')).toBeInViewport();

  await page.getByRole('navigation', { name: en.ui.idiomaRotulo }).getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(/\/#jornada$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('#jornada')).toBeInViewport();
});

test('sem âncora na URL, mantém a seção que está na tela', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  // A página usa rolagem suave: espera a seção chegar ao topo antes de clicar.
  await page.evaluate(() => document.getElementById('ficha')!.closest('section')!.scrollIntoView());
  await page.waitForFunction(() => Math.abs(document.getElementById('ficha')!.closest('section')!.getBoundingClientRect().top) < 100);
  // Clique de mouse na posição real: o click() do Playwright rolaria a página antes (o seletor fica num topo sticky).
  const caixa = (await page.getByRole('navigation', { name: pt.ui.idiomaRotulo }).getByRole('link', { name: 'English' }).boundingBox())!;
  await page.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  await expect(page).toHaveURL(/\/en\/#ficha$/);
  await expect(page.locator('#ficha')).toBeInViewport();
});

test('no topo da página, troca de idioma sem âncora', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('navigation', { name: pt.ui.idiomaRotulo }).getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
});

test('celular: seletor fica no painel do menu e mantém a âncora', async ({ page }) => {
  await abrir(page, 390, 'escuro', '/en/#taverna');
  await esperarIslands(page, ['MenuPrincipal']);
  // No topo do celular o seletor não aparece
  await expect(page.locator('.seletor-topo')).toBeHidden();
  await page.getByRole('button', { name: en.ui.menuAbrir }).click();
  const grupo = page.getByRole('group', { name: en.ui.idiomaRotulo });
  await expect(grupo.locator('a[aria-current="page"]')).toHaveAttribute('data-idioma', 'en');
  await grupo.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(/\/#taverna$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
});

test('sem JS, o seletor ainda leva à outra versão', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('navigation', { name: pt.ui.idiomaRotulo }).getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await ctx.close();
});

// Nenhum texto em português sobrando no /en/: cada texto visível do /en/ não pode ser igual a um texto do /,
// exceto nomes próprios, termos técnicos e itens iguais nas duas línguas.
const IGUAIS_NAS_DUAS = new Set([
  'Gabriel Leandro da Rosa', 'b4el', 'Press Start', 'Omnichat', 'Wanted Eggs', 'Stack', 'PT', 'EN', '|', 'XP',
  'LinkedIn', 'GitHub', 'gleandro764@gmail.com', '???', 'Estácio', 'Unixbank', 'Connect Art', '2019 – 2024',
  'Web Designer', '▶',
  // Nome do pacote de ícones nos créditos
  '1-Bit Pack',
  // Fonte e licença nos créditos (nomes próprios)
  'Pixelify Sans',
  'SIL Open Font License 1.1',
  // Itens do inventário são nomes de tecnologia (iguais nas duas línguas)
  ...pt.inventario.flatMap((g) => g.itens.map((i) => i.nome)),
]);

test('nada sem traduzir: textos visíveis do /en/ diferentes dos do /', async ({ page }) => {
  const textos = async (caminho: string) => {
    await abrir(page, 1440, 'escuro', caminho);
    return page.evaluate(() => {
      const out = new Set<string>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const t = (walker.currentNode.textContent ?? '').replace(/\s+/g, ' ').trim();
        const el = walker.currentNode.parentElement!;
        if (!t || el.closest('script,style,.tags,.tag,[aria-hidden="true"]')) continue;
        out.add(t);
      }
      return [...out];
    });
  };
  const doPt = new Set(await textos('/'));
  const doEn = await textos('/en/');
  const repetidos = doEn.filter((t) => doPt.has(t) && !IGUAIS_NAS_DUAS.has(t) && /[a-zà-ú]{4,}/i.test(t) && t.includes(' '));
  expect(repetidos, repetidos.join('\n')).toEqual([]);
});
