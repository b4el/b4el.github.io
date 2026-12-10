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

test('mapa do hero: arquivo leve e só no layout de duas colunas', async ({ page, request }) => {
  const r = await request.get('/mapa-hero.png');
  expect(r.status()).toBe(200);
  expect((await r.body()).length).toBeLessThan(10 * 1024);
  const antes = (p: typeof page) => p.evaluate(() => getComputedStyle(document.querySelector('.hero')!, '::before'));
  await abrir(page, 1440, 'escuro');
  const desktop = await antes(page);
  expect(desktop.display).toBe('block');
  expect(desktop.maskImage).toContain('mapa-hero.png');
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await antes(page)).display).toBe('none');
});

for (const largura of [1024, 1280, 1440, 1920]) {
  for (const { codigo, caminho } of IDIOMAS_TESTE) {
    test(`mapa do hero: nenhuma peça embaixo das caixas (${largura}px, ${codigo})`, async ({ page }) => {
      await abrir(page, largura, 'escuro', caminho);
      const resultado = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/mapa-hero.png';
        await img.decode();
        const cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        const ctx = cv.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, img.width, img.height);
        const ESCALA = 2; // o CSS amplia o PNG 2×
        const hero = document.querySelector('.hero')!.getBoundingClientRect();
        const esquerda = hero.left + (hero.width - img.width * ESCALA) / 2;
        const opaco = (x: number, y: number) => {
          const mx = Math.floor((x - esquerda) / ESCALA);
          const my = Math.floor((y - hero.top) / ESCALA);
          if (mx < 0 || my < 0 || mx >= img.width || my >= img.height) return false;
          return data[(my * img.width + mx) * 4 + 3]! > 0;
        };
        let pixels = 0;
        for (const caixa of document.querySelectorAll('.hero .caixa')) {
          const r = caixa.getBoundingClientRect();
          // Caixa + sombra (até 8 px para baixo e para a direita).
          for (let y = r.top; y < r.bottom + 8; y += 1) for (let x = r.left; x < r.right + 8; x += 1) if (opaco(x, y)) pixels++;
        }
        return { pixels, cabe: img.height * ESCALA <= hero.height };
      });
      expect(resultado).toEqual({ pixels: 0, cabe: true });
    });
  }
}
