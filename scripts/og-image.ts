// Gera public/og-image.png (1200×630), public/favicon.svg, favicon-32.png e apple-touch-icon.png
// a partir do personagem original do projeto (src/icons/personagem.ts). Rodar com: npm run og
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { CABECA, CORES_PERSONAGEM, desenharAvatar, type Grade } from '../src/icons/personagem.ts';
import { lerTokens } from '../src/styles/tokens.ts';
import { pt } from '../src/data/pt.ts';
import { en } from '../src/data/en.ts';

// Cores do tema escuro, lidas dos tokens do global.css (nada copiado à mão).
const t = lerTokens(readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8'), 'escuro');
// Grade de cores → SVG (um <rect> por sequência de pixels iguais na linha), em escala inteira.
function svg(grade: Grade, escala: number): string {
  const h = grade.length;
  const w = grade[0]!.length;
  const rects: string[] = [];
  grade.forEach((linha, y) => {
    let x = 0;
    while (x < w) {
      const k = linha[x];
      if (!k) {
        x++;
        continue;
      }
      let fim = x + 1;
      while (fim < w && linha[fim] === k) fim++;
      const cor = CORES_PERSONAGEM.avatar[k as keyof typeof CORES_PERSONAGEM.avatar];
      rects.push(`<rect x="${x}" y="${y}" width="${fim - x}" height="1" fill="${cor}"/>`);
      x = fim;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * escala}" height="${h * escala}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${rects.join('')}</svg>`;
}

const corpo = desenharAvatar('parado');
const cabeca = corpo.slice(CABECA.y, CABECA.y + CABECA.lado).map((l) => l.slice(CABECA.x, CABECA.x + CABECA.lado));

const fonte = (arq: string) =>
  `data:font/woff2;base64,${readFileSync(new URL(`../node_modules/${arq}`, import.meta.url)).toString('base64')}`;
const pixelify = fonte('@fontsource-variable/pixelify-sans/files/pixelify-sans-latin-wght-normal.woff2');
const inter = fonte('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
// "C" e "G" redesenhados (scripts/fonte-cg.py): na Pixelify original parecem "0" e "6".
const cg = (peso: number) =>
  `@font-face{font-family:CG;src:url(data:font/woff2;base64,${readFileSync(new URL(`../src/fontes/pixel-cg-${peso}.woff2`, import.meta.url)).toString('base64')}) format('woff2');font-weight:${peso};unicode-range:U+43,U+47,U+63}`;

const og = (perfil: typeof pt.perfil, url: string) => `<!doctype html><html><head><style>
@font-face{font-family:Pixelify;src:url(${pixelify}) format('woff2');font-weight:400 700}
@font-face{font-family:Inter;src:url(${inter}) format('woff2');font-weight:100 900}
${cg(600)}${cg(700)}
*{margin:0;box-sizing:border-box;font-variant-ligatures:none;font-feature-settings:'liga' 0,'calt' 0}
body{width:1200px;height:630px;background:${t.fundo};color:${t.texto};font-family:Inter;
  background-image:linear-gradient(${t.painel} 2px,transparent 2px),linear-gradient(90deg,${t.painel} 2px,transparent 2px);background-size:40px 40px;
  display:grid;place-items:center}
.caixa{width:1080px;height:500px;background:${t.painel};border:8px solid ${t.borda};
  box-shadow:inset 0 0 0 6px ${t.painel},inset 0 0 0 10px ${t.moldura},14px 14px 0 ${t.sombra};
  display:flex;align-items:center;gap:56px;padding:0 64px}
.avatar{flex:none;line-height:0;padding:16px 24px;background:${t['painel-2']};border:6px solid ${t.borda};box-shadow:8px 8px 0 ${t.sombra}}
h1{font-family:CG,Pixelify;font-weight:700;font-size:76px;line-height:1.02}
.classe{font-family:CG,Pixelify;font-weight:600;font-size:31px;white-space:nowrap;color:${t['ambar-texto']};margin-top:22px}
.url{margin-top:34px;font-size:28px;color:${t['texto-suave']}}
.cursor{color:${t.ambar}}
</style></head><body><div class="caixa">
<div class="avatar">${svg(corpo, 5)}</div>
<div><h1>${perfil.nome}</h1><p class="classe">${perfil.classe}</p>
<p class="url"><span class="cursor">▶</span> ${url}</p></div>
</div></body></html>`;

// Ícone: a cabeça (20×20) na maior escala inteira que cabe (favicon 32 px: 1×, centrada; Apple 180 px: 8×).
const icone = (px: number, fundo: boolean) => `<!doctype html><html><head><style>
*{margin:0}body{width:${px}px;height:${px}px;display:grid;place-items:center;background:${fundo ? t.fundo : 'transparent'}}
svg{display:block}</style></head><body>${svg(cabeca, Math.max(1, Math.floor((fundo ? px * 0.9 : px) / CABECA.lado)))}</body></html>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });

// Uma imagem de prévia por idioma (o caminho vem de meta.ogImagem de cada arquivo de dados).
for (const [dados, url] of [[pt, 'b4el.github.io'], [en, 'b4el.github.io/en']] as const) {
  await pagina.setContent(og(dados.perfil, url));
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: `public${dados.meta.ogImagem}` });
}

await pagina.setViewportSize({ width: 32, height: 32 });
await pagina.setContent(icone(32, false));
await pagina.screenshot({ path: 'public/favicon-32.png', omitBackground: true });

await pagina.setViewportSize({ width: 180, height: 180 });
await pagina.setContent(icone(180, true));
await pagina.screenshot({ path: 'public/apple-touch-icon.png' });

await navegador.close();

// SVG: o navegador desenha a cabeça vetorial no tamanho da aba (nítida em qualquer densidade).
writeFileSync('public/favicon.svg', svg(cabeca, 1).replace(/width="20" height="20"/, 'width="32" height="32"'));
console.log('Gerados: og-image.png, og-image-en.png, favicon.svg, favicon-32.png, apple-touch-icon.png');
