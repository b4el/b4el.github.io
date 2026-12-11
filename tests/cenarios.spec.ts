// Rodada 14: cenários de fundo no Inventário, Grimório, Jornada e Taverna (scripts/cenarios.mjs),
// no mesmo esquema do quarto da Ficha (tests/ficha.spec.ts).
import { expect, test } from '@playwright/test';

const CENARIOS = ['inventario', 'grimorio', 'jornada', 'taverna'] as const;
const PAGINAS = [
  { codigo: 'pt', url: '/' },
  { codigo: 'en', url: '/en/' },
];

test('cenários: só a partir de 1408 px (e os PNGs nem são baixados antes disso)', async ({ page }) => {
  for (const [largura, aparece] of [
    [1024, false],
    [1407, false],
    [1408, true],
    [1920, true],
  ] as const) {
    const baixados: string[] = [];
    page.on('request', (r) => {
      if (/\/cenario-[a-z]+\.png$/.test(r.url())) baixados.push(r.url());
    });
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    for (const nome of CENARIOS) await page.locator(`.secao-cenario-${nome}`).scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    const estilos = await page.evaluate(
      (nomes) =>
        nomes.map((nome) => {
          const s = getComputedStyle(document.querySelector(`.secao-cenario-${nome}`)!, '::before');
          return { nome, display: s.display, mascara: s.maskImage || (s as unknown as Record<string, string>).webkitMaskImage };
        }),
      [...CENARIOS],
    );
    for (const e of estilos) {
      expect(e.display, `${e.nome} a ${largura}px`).toBe(aparece ? 'block' : 'none');
      if (aparece) expect(e.mascara).toContain(`cenario-${e.nome}.png`);
    }
    if (!aparece) expect(baixados, `${largura}px`).toHaveLength(0);
    page.removeAllListeners('request');
  }
});

for (const nome of CENARIOS) {
  test(`cenários: ${nome} leve`, async ({ request }) => {
    const r = await request.get(`/cenario-${nome}.png`);
    expect(r.ok()).toBe(true);
    expect((await r.body()).length).toBeLessThan(10 * 1024);
  });
}

for (const largura of [1408, 1440, 1600, 1920]) {
  for (const p of PAGINAS) {
    test(`cenários: folga de 32 px entre as peças e o conteúdo (${largura}px, ${p.codigo})`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto(p.url);
      const resultados = await page.evaluate(async (nomes) => {
        const saida: Record<string, number> = {};
        for (const nome of nomes) {
          // Colunas da máscara (1×) que têm algum pixel opaco.
          const img = new Image();
          img.src = `/cenario-${nome}.png`;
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
          const secao = document.querySelector(`.secao-cenario-${nome}`)!;
          const caixaSecao = secao.getBoundingClientRect();
          const origem = caixaSecao.left + caixaSecao.width / 2 - img.width;
          // Tudo o que tem conteúdo na seção (com a sombra de 4 px das caixas).
          const caixas = [...secao.querySelectorAll('.container-site *')]
            .map((e) => e.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0);
          const esq = Math.min(...caixas.map((r) => r.left));
          const dir = Math.max(...caixas.map((r) => r.right)) + 4;
          let menor = Infinity;
          for (const x of ocupadas) {
            const a = origem + x * 2;
            const b = a + 2;
            if (b <= esq) menor = Math.min(menor, esq - b);
            else if (a >= dir) menor = Math.min(menor, a - dir);
            else menor = -1; // peça embaixo do conteúdo
          }
          saida[nome] = menor;
        }
        return saida;
      }, [...CENARIOS]);
      for (const nome of CENARIOS) expect(resultados[nome], nome).toBeGreaterThanOrEqual(32);
    });
  }
}
