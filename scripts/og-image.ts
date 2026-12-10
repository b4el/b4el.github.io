// Gera public/og-image.png (1200×630), public/favicon.svg, favicon-32.png e apple-touch-icon.png
// a partir dos sprites originais do projeto. Rodar com: npm run og
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { spriteParaRetangulos, type NomeSprite } from '../src/icons/sprites.ts';
import { pt } from '../src/data/pt.ts';
import { en } from '../src/data/en.ts';

// Cores fixas (sem variáveis CSS): paleta do tema escuro.
const cores: Record<string, string> = {
  currentColor: '#05060d',
  'var(--sprite-ambar)': '#ffb547',
  'var(--sprite-claro)': '#f3ead3',
  'var(--sprite-ciano)': '#6cc9f0',
  'var(--sprite-verde)': '#7bd88f',
};

function svg(nome: NomeSprite, tamanho: number, contorno = '#05060d'): string {
  const { largura, altura, retangulos } = spriteParaRetangulos(nome);
  const rects = retangulos
    .map((r) => {
      const cor = r.cor === 'currentColor' ? contorno : (cores[r.cor] ?? r.cor);
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1" fill="${cor}"/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}" viewBox="0 0 ${largura} ${altura}" shape-rendering="crispEdges">${rects}</svg>`;
}

const fonte = (arq: string) =>
  `data:font/woff2;base64,${readFileSync(new URL(`../node_modules/${arq}`, import.meta.url)).toString('base64')}`;
const pixelify = fonte('@fontsource-variable/pixelify-sans/files/pixelify-sans-latin-wght-normal.woff2');
const inter = fonte('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');

const og = (perfil: typeof pt.perfil, url: string) => `<!doctype html><html><head><style>
@font-face{font-family:Pixelify;src:url(${pixelify}) format('woff2');font-weight:400 700}
@font-face{font-family:Inter;src:url(${inter}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box;font-variant-ligatures:none;font-feature-settings:'liga' 0,'calt' 0}
body{width:1200px;height:630px;background:#14172a;color:#f3ead3;font-family:Inter;
  background-image:linear-gradient(#1e2340 2px,transparent 2px),linear-gradient(90deg,#1e2340 2px,transparent 2px);background-size:40px 40px;
  display:grid;place-items:center}
.caixa{width:1080px;height:500px;background:#1e2340;border:8px solid #f3ead3;
  box-shadow:inset 0 0 0 6px #1e2340,inset 0 0 0 10px #4b5389,14px 14px 0 #05060d;
  display:flex;align-items:center;gap:56px;padding:0 64px}
.avatar{flex:none;padding:16px;background:#282e54;border:6px solid #f3ead3;box-shadow:8px 8px 0 #05060d}
h1{font-family:Pixelify;font-weight:700;font-size:76px;line-height:1.02}
.classe{font-family:Pixelify;font-weight:600;font-size:31px;white-space:nowrap;color:#ffc46b;margin-top:22px}
.url{margin-top:34px;font-size:28px;color:#bdb8d0}
.cursor{color:#ffb547}
</style></head><body><div class="caixa">
<div class="avatar">${svg('avatar', 224)}</div>
<div><h1>${perfil.nome}</h1><p class="classe">${perfil.classe}</p>
<p class="url"><span class="cursor">▶</span> ${url}</p></div>
</div></body></html>`;

const icone = (px: number, fundo: boolean) => `<!doctype html><html><head><style>
*{margin:0}body{width:${px}px;height:${px}px;display:grid;place-items:center;background:${fundo ? '#14172a' : 'transparent'}}
</style></head><body>${svg('avatar', fundo ? Math.round(px * 0.8) : px)}</body></html>`;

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

writeFileSync('public/favicon.svg', svg('avatar', 32));
console.log('Gerados: og-image.png, og-image-en.png, favicon.svg, favicon-32.png, apple-touch-icon.png');
