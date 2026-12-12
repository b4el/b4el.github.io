import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { estudoOmnichat } from '../src/data/omnichat';
import { abrir, congelarAnimacoes, LARGURAS, TEMAS } from './util';

// Estudo de caso do Omnichat (/omnichat/ e /en/omnichat/).
const PAGINAS = [
  { codigo: 'pt', inicio: '/', caminho: '/omnichat/', outro: '/en/omnichat/', e: estudoOmnichat('pt') },
  { codigo: 'en', inicio: '/en/', caminho: '/en/omnichat/', outro: '/omnichat/', e: estudoOmnichat('en') },
] as const;

/** Rola a página inteira e a galeria para o carregamento preguiçoso puxar todas as imagens. */
async function carregarImagens(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    const g = document.getElementById('galeria')!;
    for (let x = 0; x <= g.scrollWidth; x += 300) {
      g.scrollLeft = x;
      await new Promise((r) => setTimeout(r, 30));
    }
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
  });
  await expect
    .poll(() => page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).length))
    .toBe(0);
}

for (const { codigo, inicio, caminho, outro, e } of PAGINAS) {
  test(`[${codigo}] estudo do Omnichat: título, números e todas as telas com texto alternativo`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    await expect(page).toHaveTitle(e.meta.titulo);
    await expect(page.locator('h1')).toHaveText(e.titulo);
    await expect(page.locator('.estudo-numero')).toHaveCount(e.numeros.length);
    await expect(page.locator('.estudo-galeria figure')).toHaveCount(e.telas.itens.length);
    await carregarImagens(page);
    const semAlt = await page.locator('main img:not([alt]), main img[alt=""]').count();
    expect(semAlt).toBe(0);
  });

  test(`[${codigo}] estudo do Omnichat: canonical, hreflang e seletor de idioma levam à mesma página`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`${caminho}$`));
    await expect(page.locator('link[rel=alternate][hreflang="en"]')).toHaveAttribute('href', /\/en\/omnichat\/$/);
    await expect(page.locator(`.cabecalho a[href="${outro}"]`).first()).toBeAttached();
    // O menu leva às seções da página inicial do idioma.
    const missoes = page.locator(`.cabecalho a[href="${inicio}#missoes"]`).first();
    await expect(missoes).toBeAttached();
  });

  test(`[${codigo}] o card da missão principal leva ao estudo de caso`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', inicio);
    const botao = page.locator('.missao-estudo a');
    await expect(botao).toHaveAttribute('href', caminho);
    await botao.click();
    await expect(page).toHaveURL(new RegExp(`${caminho}$`));
    await expect(page.locator('h1')).toHaveText(e.titulo);
  });

  for (const tema of TEMAS) {
    test(`[${codigo}] estudo do Omnichat sem rolagem lateral nem violações de acessibilidade — ${tema}`, async ({ page }) => {
      for (const largura of LARGURAS) {
        await abrir(page, largura, tema, caminho);
        const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(sobra, `${largura}px`).toBeLessThanOrEqual(0);
      }
      await congelarAnimacoes(page);
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      const resumo = r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
      expect(resumo, resumo.join('\n')).toEqual([]);
    });
  }
}

test('galeria do Omnichat: "Próxima" e a seta do teclado avançam uma tela', async ({ page }) => {
  await abrir(page, 1440, 'escuro', '/omnichat/');
  const galeria = page.locator('#galeria');
  const posicao = () => galeria.evaluate((g) => Math.round(g.scrollLeft));
  expect(await posicao()).toBe(0);
  await page.getByRole('button', { name: /Próxima/ }).click();
  await expect.poll(posicao).toBeGreaterThan(200);
  const depoisDoBotao = await posicao();
  await galeria.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(posicao).toBeGreaterThan(depoisDoBotao);
});

test('estudo do Omnichat não mostra nomes reais nem pendências', async ({ request }) => {
  for (const caminho of ['/omnichat/', '/en/omnichat/']) {
    const html = await (await request.get(caminho)).text();
    // Os dois nomes reais que apareciam nas telas foram borrados nas imagens; também não podem estar no texto.
    expect(html).not.toMatch(/Giliard|\bSara\b/i);
    expect(html).not.toContain('TODO');
  }
});
