import { expect, test } from '@playwright/test';
import { abrir, congelarAnimacoes, IDIOMAS_TESTE, LARGURAS, TEMAS } from './util';

// Roda dentro do navegador: lista textos cortados, com reticências, fora da tela ou estourando o pai.
export function detectarCortes(): string[] {
        const problemas: string[] = [];
        const vw = document.documentElement.clientWidth;
        const visivel = (el: Element) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 1 && r.height > 1;
        };
        const ehSrOnly = (el: Element) => !!el.closest('.sr-only, [aria-hidden="true"] .letra');
        for (const el of document.querySelectorAll('body *')) {
          if (!visivel(el) || ehSrOnly(el)) continue;
          // Só elementos que têm texto próprio
          const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0);
          if (!temTexto) continue;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const nome = `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${el.textContent!.trim().slice(0, 40)}"`;
          // 1) texto escondido por overflow
          const esconde = /hidden|clip|auto|scroll/.test(cs.overflowX + cs.overflowY);
          if (esconde && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
            problemas.push(`overflow: ${nome}`);
          }
          // 2) text-overflow: ellipsis
          if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth) problemas.push(`reticências: ${nome}`);
          // 3) saindo da tela
          if (r.right > vw + 1 || r.left < -1) problemas.push(`fora da tela: ${nome}`);
          // 4) texto maior que o próprio pai (estourando a caixa)
          const pai = el.parentElement;
          if (pai) {
            const rp = pai.getBoundingClientRect();
            if (r.right > rp.right + 2 && getComputedStyle(pai).overflowX === 'visible' && el.scrollWidth > rp.width + 2) {
              problemas.push(`estoura o pai: ${nome}`);
            }
          }
        }
        return problemas;
      }


// Mede, em cada largura e tema, se algum texto está cortado ou se a página rola na horizontal.
for (const { codigo, caminho } of IDIOMAS_TESTE) {
for (const largura of LARGURAS) {
  for (const tema of TEMAS) {
    test(`[${codigo}] sem texto cortado em ${largura}px (${tema})`, async ({ page }) => {
      await abrir(page, largura, tema, caminho);
      await congelarAnimacoes(page);

      const rolagemHorizontal = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(rolagemHorizontal, 'a página não pode rolar na horizontal').toBeLessThanOrEqual(0);

      const cortados = await page.evaluate(detectarCortes);
      expect(cortados, cortados.join('\n')).toEqual([]);
    });
  }
}

}

test('controle: o detector acusa um texto cortado de propósito', async ({ page }) => {
  await abrir(page, 390, 'escuro');
  await page.evaluate(() => {
    const p = document.createElement('p');
    p.textContent = 'Texto propositalmente longo demais para caber';
    p.style.cssText = 'width:60px;overflow:hidden;white-space:nowrap';
    document.querySelector('main')!.prepend(p);
  });
  const cortados = await page.evaluate(detectarCortes);
  expect(cortados.some((c) => c.includes('propositalmente'))).toBe(true);
});
