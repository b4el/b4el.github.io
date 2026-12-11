// Rodada 12: Ficha do personagem — texto novo (agentes de IA), "Missões ativas" e o fundo "quarto do personagem".
import { expect, test } from '@playwright/test';

const PAGINAS = [
  { codigo: 'pt', url: '/', titulo: 'Missões ativas', termos: ['Orca', 'Obsidian', 'Codex', 'Claude Code'] },
  { codigo: 'en', url: '/en/', titulo: 'Active quests', termos: ['Orca', 'Obsidian', 'Codex', 'Claude Code'] },
];

for (const p of PAGINAS) {
  test(`ficha (${p.codigo}): resumo fala dos agentes de IA e "Missões ativas" tem 3 itens com ícone e status`, async ({ page }) => {
    await page.goto(p.url);
    const resumo = page.locator('.ficha-resumo p');
    for (const termo of p.termos) await expect(resumo).toContainText(termo);
    const caixa = page.locator('.missoes-ativas');
    await expect(caixa.locator('h3')).toHaveText(p.titulo);
    const itens = caixa.locator('.missao-ativa');
    await expect(itens).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect(itens.nth(i).locator('svg, img').first()).toBeVisible();
      // O status não depende só do ícone: o texto vai para leitores de tela.
      await expect(itens.nth(i).locator('.sr-only')).toHaveText(/\(.+\)/);
    }
  });
}

test('ficha: quarto só a partir de 1408 px (e o PNG nem é baixado antes disso)', async ({ page }) => {
  for (const [largura, aparece] of [
    [1024, false],
    [1407, false],
    [1408, true],
    [1920, true],
  ] as const) {
    const baixados: string[] = [];
    page.on('request', (r) => {
      if (r.url().endsWith('/quarto.png')) baixados.push(r.url());
    });
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    await page.locator('#ficha').scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    const estilo = await page.evaluate(() => {
      const s = getComputedStyle(document.querySelector('.secao-ficha')!, '::before');
      return { display: s.display, mascara: s.maskImage || (s as unknown as Record<string, string>).webkitMaskImage };
    });
    expect(estilo.display, `${largura}px`).toBe(aparece ? 'block' : 'none');
    if (aparece) expect(estilo.mascara).toContain('quarto.png');
    else expect(baixados, `${largura}px`).toHaveLength(0);
    page.removeAllListeners('request');
  }
});

test('ficha: arquivo do quarto leve', async ({ request }) => {
  const r = await request.get('/quarto.png');
  expect(r.ok()).toBe(true);
  expect((await r.body()).length).toBeLessThan(10 * 1024);
});

for (const largura of [1408, 1440, 1600, 1920]) {
  for (const p of PAGINAS) {
    test(`ficha: folga de 32 px entre as peças do quarto e as caixas (${largura}px, ${p.codigo})`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto(p.url);
      const resultado = await page.evaluate(async () => {
        // Colunas da máscara (1×) que têm algum pixel opaco.
        const img = new Image();
        img.src = '/quarto.png';
        await img.decode();
        const cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        const ctx = cv.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
        const ocupadas: number[] = [];
        for (let x = 0; x < cv.width; x++) {
          for (let y = 0; y < cv.height; y++) {
            if (data[(y * cv.width + x) * 4 + 3] > 0) {
              ocupadas.push(x);
              break;
            }
          }
        }
        // Na tela: ampliado 2× e centralizado na seção.
        const secao = document.querySelector('.secao-ficha')!.getBoundingClientRect();
        const origem = secao.left + secao.width / 2 - img.width;
        const xs = ocupadas.map((x) => [origem + x * 2, origem + x * 2 + 2]);
        // Tudo o que tem conteúdo na seção (com a sombra de 4 px das caixas).
        const caixas = [...document.querySelectorAll('.secao-ficha .container-site > *, .secao-ficha .caixa, .secao-ficha .conquista')]
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.width > 0);
        const esq = Math.min(...caixas.map((r) => r.left));
        const dir = Math.max(...caixas.map((r) => r.right)) + 4;
        let menor = Infinity;
        for (const [a, b] of xs) {
          if (b <= esq) menor = Math.min(menor, esq - b);
          else if (a >= dir) menor = Math.min(menor, a - dir);
          else menor = -1; // peça embaixo do conteúdo
        }
        return menor;
      });
      expect(resultado).toBeGreaterThanOrEqual(32);
    });
  }
}
