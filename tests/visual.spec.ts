// Rodada 8: créditos dos ícones, cores só em tokens, avatar piscando e mapa do hero.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { abrir, IDIOMAS_TESTE } from './util';

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`créditos dos ícones no rodapé (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const creditos = page.locator('footer details.creditos');
    await expect(creditos.locator('summary')).toHaveText(c.ui.creditos.titulo);
    // Abre pelo teclado (o <summary> é focável e abre com Enter).
    await creditos.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(creditos).toHaveAttribute('open', '');
    for (const item of c.ui.creditos.itens) {
      await expect(creditos.locator(`a[href="${item.url}"]`)).toBeVisible();
      await expect(creditos.locator(`a[href="${item.licencaUrl}"]`)).toBeVisible();
      await expect(creditos).toContainText(item.autor);
    }
  });
}

test('texto da licença MIT do pixelarticons publicado', async ({ request }) => {
  const r = await request.get('/licencas/pixelarticons.txt');
  expect(r.status()).toBe(200);
  const texto = await r.text();
  expect(texto).toContain('MIT License');
  expect(texto).toContain('Gerrit Halfmann');
});

test('nenhuma cor em hex fora dos tokens (src/ e scripts/)', () => {
  const arquivos: string[] = [];
  const listar = (dir: string) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) listar(p);
      else if (/\.(ts|tsx|astro|css|mjs)$/.test(nome)) arquivos.push(p);
    }
  };
  listar('src');
  listar('scripts');
  const soltas: string[] = [];
  for (const arq of arquivos) {
    let texto = readFileSync(arq, 'utf8');
    const nome = arq.replace(/\\/g, '/');
    if (nome.endsWith('src/styles/global.css')) {
      // Os blocos de tokens (e a cópia do tema claro para quem está sem JS) são o lugar das cores.
      texto = texto.replace(/\/\* tokens:(\w+) \*\/[\s\S]*?\/\* fim:tokens:\1 \*\//g, '');
      texto = texto.replace(/@media \(prefers-color-scheme: light\) \{[\s\S]*?\n\}/, '');
    }
    if (nome.endsWith('src/icons/sprites.ts')) {
      // Única exceção: as cores fixas do personagem (CORES_AVATAR). As grades usam '#' como contorno.
      texto = texto.replace(/export const CORES_AVATAR = \{[\s\S]*?\} as const;/, '');
      texto = texto.replace(/'[.#a-z]+',/g, '');
    }
    for (const m of texto.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/g)) soltas.push(`${nome}: ${m[0]}`);
  }
  expect(soltas).toEqual([]);
});

test('avatar pisca e para com movimento reduzido', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  const palpebra = page.locator('.hero-avatar .palpebra');
  await expect(palpebra).toHaveCount(1);
  expect(await palpebra.evaluate((el) => getComputedStyle(el).animationName)).toBe('piscar');
  // Uma animação nova só: a piscada (o pulinho só roda ao tocar).
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const estilo = await palpebra.evaluate((el) => ({ nome: getComputedStyle(el).animationName, opacidade: getComputedStyle(el).opacity }));
  expect(estilo).toEqual({ nome: 'none', opacidade: '0' });
});

test('ícones de interface seguem a cor do texto em volta', async ({ page }) => {
  await abrir(page, 1440, 'claro');
  const diferentes = await page.evaluate(() =>
    [...document.querySelectorAll('svg.sprite-ui')]
      .filter((s) => !s.closest('.hero-local'))
      .filter((s) => getComputedStyle(s).color !== getComputedStyle(s.parentElement!).color)
      .map((s) => s.parentElement!.className),
  );
  expect(diferentes).toEqual([]);
});

// Rodada 9: o mapa é um só, do hero até o fim das Missões, em dois arquivos cortados na linha 23 da grade.
const MAPAS = { hero: '/mapa-hero.png', missoes: '/mapa-missoes.png' } as const;

test('mapa: arquivos leves, cada parte só a partir da sua largura e parando antes da Ficha', async ({ page, request }) => {
  for (const url of Object.values(MAPAS)) {
    const r = await request.get(url);
    expect(r.status()).toBe(200);
    expect((await r.body()).length).toBeLessThan(10 * 1024);
  }
  const antes = (p: typeof page) =>
    p.evaluate(() =>
      ['.hero', '.mundo'].map((s) => {
        const e = getComputedStyle(document.querySelector(s)!, '::before');
        return { display: e.display, mascara: e.maskImage };
      }),
    );
  await abrir(page, 1440, 'escuro');
  const [hero, mundo] = await antes(page);
  expect(hero).toEqual({ display: 'block', mascara: expect.stringContaining('mapa-hero.png') });
  expect(mundo).toEqual({ display: 'block', mascara: expect.stringContaining('mapa-missoes.png') });
  // O .mundo envolve só o hero e as Missões.
  expect(await page.evaluate(() => [...document.querySelectorAll('.mundo > section')].map((s) => s.id || s.getAttribute('aria-labelledby')))).toEqual(['inicio', 'missoes']);
  await page.setViewportSize({ width: 1279, height: 900 });
  expect((await antes(page)).map((e) => e.display)).toEqual(['block', 'none']);
  await page.setViewportSize({ width: 1023, height: 900 });
  expect((await antes(page)).map((e) => e.display)).toEqual(['none', 'none']);
});

// Abaixo do ponto de corte o navegador não baixa a máscara (o ::before fica display: none).
for (const [largura, esperado] of [
  [390, []],
  [1023, []],
  [1024, ['mapa-hero.png']],
  [1279, ['mapa-hero.png']],
  [1280, ['mapa-hero.png', 'mapa-missoes.png']],
] as const) {
  const titulo = esperado.length ? `baixa só ${esperado.join(' + ')}` : 'não baixa nenhuma parte';
  test(`mapa: em ${largura}px ${titulo}`, async ({ page }) => {
    const baixados = new Set<string>();
    page.on('request', (r) => {
      const nome = new URL(r.url()).pathname.slice(1);
      if (nome.startsWith('mapa')) baixados.add(nome);
    });
    await abrir(page, largura, 'escuro');
    await page.waitForLoadState('networkidle');
    expect([...baixados].sort()).toEqual([...esperado]);
  });
}

// Folga de uma célula (32 px) entre qualquer peça visível e qualquer caixa (com a sombra de 8 px) ou título.
// 1024, 1152 e 1279: layout fluido, só o mapa do hero. 1280+: o mapa inteiro.
for (const largura of [1024, 1152, 1279, 1280, 1440, 1920]) {
  for (const { codigo, caminho } of IDIOMAS_TESTE) {
    test(`mapa: folga de 32 px entre as peças e as caixas/títulos (${largura}px, ${codigo})`, async ({ page }) => {
      await abrir(page, largura, 'escuro', caminho);
      const resultado = await page.evaluate(
        async ({ MAPAS, completo }) => {
          const ESCALA = 2; // o CSS amplia o PNG 2×
          const FOLGA = 32;
          const SOMBRA = 8;
          const ler = async (url: string) => {
            const img = new Image();
            img.src = url;
            await img.decode();
            const cv = document.createElement('canvas');
            cv.width = img.width;
            cv.height = img.height;
            const ctx = cv.getContext('2d')!;
            ctx.drawImage(img, 0, 0);
            return { img, data: ctx.getImageData(0, 0, img.width, img.height).data };
          };
          const mundo = document.querySelector('.mundo')!.getBoundingClientRect();
          const hero = document.querySelector('.hero')!.getBoundingClientRect();
          const obstaculos = [
            ...document.querySelectorAll('.mundo .caixa, .mundo h1, .mundo h2, .mundo h3, .mundo h4, .mundo p, .mundo .titulo-icone'),
          ].map((e) => {
            const r = e.getBoundingClientRect();
            return [r.left - FOLGA, r.top - FOLGA, r.right + SOMBRA + FOLGA, r.bottom + SOMBRA + FOLGA];
          });
          const partes = [{ ...(await ler(MAPAS.hero)), topo: hero.top }];
          if (completo) partes.push({ ...(await ler(MAPAS.missoes)), topo: mundo.top + 736 });
          let perto = 0;
          let opacos = 0;
          for (const { img, data, topo } of partes) {
            const esquerda = mundo.left + (mundo.width - img.width * ESCALA) / 2;
            for (let my = 0; my < img.height; my++) {
              for (let mx = 0; mx < img.width; mx++) {
                if (!data[(my * img.width + mx) * 4 + 3]) continue;
                const x0 = esquerda + mx * ESCALA;
                const y0 = topo + my * ESCALA;
                if (x0 + ESCALA <= 0 || x0 >= innerWidth) continue; // fora da tela
                opacos++;
                if (obstaculos.some(([a, b, c, d]) => x0 < c && x0 + ESCALA > a && y0 < d && y0 + ESCALA > b)) perto++;
              }
            }
          }
          const h = partes[0]!.img.height * ESCALA;
          const cabe = h <= hero.height && (!completo || 736 + partes[1]!.img.height * ESCALA <= mundo.height);
          return { perto, cabe, temPecas: opacos > 0 };
        },
        { MAPAS, completo: largura >= 1280 },
      );
      expect(resultado).toEqual({ perto: 0, cabe: true, temPecas: true });
    });
  }
}
