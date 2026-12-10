import { expect, test } from '@playwright/test';
import { abrir, esperarIslands, IDIOMAS_TESTE } from './util';

// Regras de legibilidade da fonte pixel (Pixelify Sans).
for (const { codigo, caminho } of IDIOMAS_TESTE) {
test(`[${codigo}] fonte pixel sem ligaduras em todos os elementos que a usam`, async ({ page }) => {
  await abrir(page, 1440, 'escuro', caminho);
  await esperarIslands(page, ['AlternarSom', 'AlternarTema', 'ConquistaSecreta', 'Konami']);
  const problemas = await page.evaluate(() => {
    const ruins: string[] = [];
    let total = 0;
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (!cs.fontFamily.includes('Pixelify')) continue;
      total++;
      const semLiga = cs.fontVariantLigatures === 'none' && /"liga" 0/.test(cs.fontFeatureSettings) && /"calt" 0/.test(cs.fontFeatureSettings);
      if (!semLiga) ruins.push(`${el.tagName.toLowerCase()}.${el.className} (${cs.fontVariantLigatures} / ${cs.fontFeatureSettings})`);
    }
    return { ruins, total };
  });
  expect(problemas.total).toBeGreaterThan(20);
  expect(problemas.ruins, problemas.ruins.join('\n')).toEqual([]);
});
}

test('"fi" não vira ligadura: a largura de "fi" é a soma de "f" + "i"', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  const larguras = await page.evaluate(() => {
    const medir = (t: string) => {
      const s = document.createElement('span');
      s.className = 'caso-rotulo';
      s.style.cssText = 'font-family:var(--font-pixel);position:absolute;white-space:pre;font-size:40px';
      s.textContent = t;
      document.body.append(s);
      const w = s.getBoundingClientRect().width;
      s.remove();
      return w;
    };
    return { fi: medir('fi'), f: medir('f'), i: medir('i') };
  });
  expect(Math.abs(larguras.fi - (larguras.f + larguras.i))).toBeLessThan(1);
});

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`[${codigo}] siglas "C++" e "CS" nunca aparecem em fonte pixel (o "C" da Pixelify parece "0")`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const emPixel = await page.evaluate(() => {
      const achados: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (!/C\+\+|\bCS\b/.test(n.textContent ?? '')) continue;
        const el = n.parentElement!;
        if (el.closest('.sr-only')) continue;
        if (getComputedStyle(el).fontFamily.includes('Pixelify')) achados.push(el.closest('h1,h2,h3,h4,p,li,span')!.textContent!.trim());
      }
      return achados;
    });
    expect(emPixel, emPixel.join('\n')).toEqual([]);
    // E os títulos continuam com o texto completo para leitores de tela/SEO
    const titulos = [c.missoes.outras[0]!.titulo, c.missoes.secundarias[0]!.titulo, c.ficha.conquistas[2]!.titulo];
    for (const t of titulos) await expect(page.getByRole('heading', { name: t })).toBeVisible();
  });
}
