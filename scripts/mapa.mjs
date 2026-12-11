// Gera o mapa-múndi de fundo, montado com peças do Kenney 1-Bit Pack (CC0): um mapa só, que começa no hero
// e desce até o fim da seção Missões. Sai em dois arquivos, cortados na linha 27 da grade:
//   public/mapa-hero.png    linhas 0–26  (atrás do hero, a partir de 1024 px)
//   public/mapa-missoes.png linhas 27–93 (continuação, a partir de 1280 px; o CSS a posiciona em top: 864px)
// (Rodada 10: o hero ganhou o personagem de corpo inteiro e a barra de status, ~4 células mais alto; o corte
// desceu da linha 23 para a 27 e tudo abaixo dele desceu 4 linhas.)
// Assim, abaixo de 1280 px o navegador só baixa o arquivo do hero.
//
// Os PNGs são máscaras (peças opacas, resto transparente) em 1× (ladrilho de 16 px); o CSS amplia 2× com
// image-rendering: pixelated, então cada pixel vira um bloco nítido de 2 px (e o arquivo fica 4× menor).
// A cor vem do CSS (token --mapa), então o mesmo arquivo serve aos dois temas.
//
// Uso: node scripts/mapa.mjs <caminho do colored-transparent_packed.png do 1-Bit Pack>
// (o pacote é baixado de https://kenney.nl/assets/1-bit-pack; não fica no repositório).
//
// O mapa tem 64 × 94 células (32 px na tela), centralizado no topo do .mundo (hero + Missões). Toda peça
// precisa cair numa REGIÃO LIVRE: células a pelo menos 32 px (uma célula) de qualquer caixa ou título, com a
// sombra de 8 px, medidas numa varredura de larguras (1024–1279 de 8 em 8 px para o hero; 1280, 1360, 1440,
// 1600 e 1920 para tudo), PT e EN, considerando só a parte visível na tela. Senão o script para.
// O teste tests/visual.spec.ts confere no navegador essa mesma folga, pixel a pixel.
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const folha = process.argv[2];
if (!folha) {
  console.error('Informe o caminho do tilesheet: node scripts/mapa.mjs <colored-transparent_packed.png>');
  process.exit(1);
}

const COLUNAS = 64;
const LINHAS = 94;
const LINHAS_HERO = 27; // corte entre os dois arquivos (27 × 32 px = 864 px, o top do .mundo::before)
const LADO = 16;

/** Regiões livres em todas as larguras medidas: [coluna inicial, coluna final, linha inicial, linha final]. */
const REGIOES_LIVRES = [
  [0, 63, 0, 0], // faixa de cima do hero
  [0, 13, 0, 93], // margem esquerda
  [51, 63, 0, 93], // margem direita
  [38, 50, 1, 7], // canto acima da caixa "Press Start"
  [0, 63, 27, 29], // faixa entre o hero e o título das Missões (só aparece a partir de 1280 px)
];
const livre = (c, l) => REGIOES_LIVRES.some(([c0, c1, l0, l1]) => c >= c0 && c <= c1 && l >= l0 && l <= l1);

// Peças (coluna, linha) no tilesheet de 16 px.
const P = {
  grama: [[5, 0], [6, 0], [7, 0]],
  arvore: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]],
  arvoreSeca: [19, 6],
  lagoa: [12, 4],
  riacho: [12, 5],
  reta: [14, 4],
  curva: [15, 4],
  te: [17, 4], // liga norte, sul e leste
  guardaCorpo: [4, 4],
  castelo: [5, 19],
  fortaleza: [4, 19],
  torre: [3, 20],
  casa: [1, 20],
  tenda: [2, 20],
  fogueira: [14, 10],
  bandeira: [17, 8],
  arco: [5, 17],
  muro: [0, 13],
  tocha: [3, 15],
  caveira: [34, 12],
  pedras: [1, 11],
  lapide: [0, 14],
};

// Gerador pseudoaleatório com semente fixa: o mapa sai sempre igual.
let semente = 2026;
const rnd = () => {
  semente = (semente + 0x6d2b79f5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const grade = Array.from({ length: LINHAS }, () => Array(COLUNAS).fill(null));
const colocar = (c, l, peca, rot = 0) => {
  if (!livre(c, l)) throw new Error(`Peça em (${c}, ${l}) ficaria a menos de uma célula de uma caixa ou título.`);
  grade[l][c] = { peca, rot };
};

// Estradas: lista de pontos ligados em L (primeiro na horizontal, depois na vertical).
const ligacoes = Array.from({ length: LINHAS }, () => Array.from({ length: COLUNAS }, () => new Set()));
function estrada(pontos) {
  for (let i = 0; i < pontos.length - 1; i++) {
    let [c, l] = pontos[i];
    const [c2, l2] = pontos[i + 1];
    while (c !== c2) {
      const d = Math.sign(c2 - c);
      ligacoes[l][c].add(d > 0 ? 'L' : 'O');
      c += d;
      ligacoes[l][c].add(d > 0 ? 'O' : 'L');
    }
    while (l !== l2) {
      const d = Math.sign(l2 - l);
      ligacoes[l][c].add(d > 0 ? 'S' : 'N');
      l += d;
      ligacoes[l][c].add(d > 0 ? 'N' : 'S');
    }
  }
}
// Estrada principal: entra pela esquerda na faixa de cima e desce até o castelo.
estrada([[0, 0], [44, 0], [44, 4]]);
// Do castelo, contorna a caixa "Press Start" pela direita e cruza a faixa entre o hero e as Missões.
estrada([[44, 4], [44, 7], [51, 7], [51, 28], [12, 28]]);
// Margem esquerda: sai da estrada de cima, passa pela casa, pela fortaleza e pela ponte e acaba no acampamento.
estrada([[12, 0], [12, 89]]);
// Margem direita: desce até a masmorra e entra nela pelo sul.
estrada([[51, 28], [51, 67], [54, 67], [54, 74], [52, 74], [52, 73]]);

for (let l = 0; l < LINHAS; l++) {
  for (let c = 0; c < COLUNAS; c++) {
    const d = ligacoes[l][c];
    if (!d.size) continue;
    const tem = (k) => d.has(k);
    const vertical = tem('N') || tem('S');
    const horizontal = tem('L') || tem('O');
    if (d.size === 3) {
      // Bifurcação: a peça original liga norte, sul e leste; gira conforme o lado que falta.
      const falta = ['N', 'L', 'S', 'O'].find((k) => !tem(k));
      colocar(c, l, P.te, { O: 0, N: 90, L: 180, S: 270 }[falta]);
    } else if (vertical && horizontal) {
      // Curva: a peça original liga leste e sul; gira para os outros casos.
      const rot = tem('L') && tem('S') ? 0 : tem('S') && tem('O') ? 90 : tem('O') && tem('N') ? 180 : 270;
      colocar(c, l, P.curva, rot);
    } else {
      colocar(c, l, P.reta, horizontal && !vertical ? 90 : 0);
    }
  }
}

// Hero: castelo, casa, bandeiras e lagoas.
colocar(44, 4, P.castelo);
colocar(12, 16, P.casa);
colocar(40, 3, P.bandeira);
colocar(47, 2, P.bandeira);
colocar(53, 10, P.lagoa);
colocar(55, 11, P.lagoa);

// Missão principal (Omnichat): fortaleza com torres e bandeira, à beira da estrada da esquerda.
colocar(13, 42, P.bandeira);
colocar(13, 43, P.torre);
colocar(13, 44, P.fortaleza);
colocar(11, 44, P.torre);
colocar(56, 49, P.lagoa);
colocar(57, 50, P.lagoa);
colocar(55, 50, P.lagoa);

// Outras missões: riacho cruzado por uma ponte (guarda-corpo em três células, mais longa que o riacho)...
const RIACHO = 68;
for (let c = 0; c <= 13; c++) if (c !== 12) colocar(c, RIACHO, P.riacho, 90);
for (let l = RIACHO - 1; l <= RIACHO + 1; l++) colocar(12, l, P.guardaCorpo);
// ...e, do outro lado, a entrada da masmorra: arco entre muros, duas tochas, caveira, árvore seca e pedras.
colocar(51, 72, P.muro);
colocar(52, 72, P.arco);
colocar(53, 72, P.muro);
colocar(51, 73, P.tocha);
colocar(53, 73, P.tocha);
colocar(53, 70, P.caveira);
colocar(56, 70, P.arvoreSeca);
colocar(56, 75, P.pedras);

// Missão secundária: a estrada da esquerda termina num acampamento; uma ruína pequena fecha a direita.
colocar(12, 90, P.tenda);
colocar(13, 90, P.fogueira);
colocar(10, 89, P.pedras);
colocar(13, 92, P.lapide);
colocar(52, 88, P.pedras);
colocar(53, 88, P.muro);
colocar(52, 89, P.lapide);

// Bosques nas margens (mais denso perto do centro de cada bosque) e grama espalhada.
const bosques = [
  [4, 6], [8, 20], [59, 5], [56, 18], [48, 6],
  [5, 36], [59, 40], [4, 54], [58, 60], [6, 78], [59, 82], [3, 92], [60, 92],
];
for (let l = 0; l < LINHAS; l++) {
  for (let c = 0; c < COLUNAS; c++) {
    if (grade[l][c] || !livre(c, l)) continue;
    if (ligacoes[l][c].size) continue;
    const perto = Math.min(...bosques.map(([bc, bl]) => Math.hypot(c - bc, l - bl)));
    // Árvore não encosta em estrada nem em construção (a grama pode).
    const vizinhoOcupado = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dl]) => {
      const v = grade[l + dl]?.[c + dc];
      return ligacoes[l + dl]?.[c + dc]?.size || (v && !P.grama.includes(v.peca) && !P.arvore.includes(v.peca));
    });
    if (!vizinhoOcupado && rnd() < Math.max(0, 0.8 - perto * 0.2)) {
      colocar(c, l, P.arvore[Math.floor(rnd() * P.arvore.length)]);
    } else if (rnd() < 0.08) {
      colocar(c, l, P.grama[Math.floor(rnd() * P.grama.length)]);
    }
  }
}

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
const png = await pagina.evaluate(
  async ({ folha, grade, LADO }) => {
    const img = new Image();
    img.src = folha;
    await img.decode();
    const linhas = grade.length;
    const colunas = grade[0].length;
    const cv = document.createElement('canvas');
    cv.width = colunas * LADO;
    cv.height = linhas * LADO;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let l = 0; l < linhas; l++) {
      for (let c = 0; c < colunas; c++) {
        const cel = grade[l][c];
        if (!cel) continue;
        ctx.save();
        ctx.translate(c * LADO + LADO / 2, l * LADO + LADO / 2);
        ctx.rotate((cel.rot * Math.PI) / 180);
        ctx.drawImage(img, cel.peca[0] * 16, cel.peca[1] * 16, 16, 16, -LADO / 2, -LADO / 2, LADO, LADO);
        ctx.restore();
      }
    }
    // Máscara de 1 bit: 1 onde a peça tem cor, 0 no resto.
    const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
    const bits = new Array(cv.width * cv.height);
    for (let i = 0; i < bits.length; i++) bits[i] = data[i * 4 + 3] > 0 ? 1 : 0;
    return { largura: cv.width, altura: cv.height, bits };
  },
  { folha: `data:image/png;base64,${readFileSync(folha).toString('base64')}`, grade, LADO },
);
await navegador.close();

// Corta o mapa em dois arquivos na linha LINHAS_HERO.
const corte = LINHAS_HERO * LADO * png.largura;
for (const [nome, bits, altura] of [
  ['mapa-hero.png', png.bits.slice(0, corte), LINHAS_HERO * LADO],
  ['mapa-missoes.png', png.bits.slice(corte), png.altura - LINHAS_HERO * LADO],
]) {
  const bytes = pngIndexado1Bit(png.largura, altura, bits);
  writeFileSync(new URL(`../public/${nome}`, import.meta.url), bytes);
  console.log(`public/${nome}: ${png.largura}×${altura} px, ${(bytes.length / 1024).toFixed(1)} KB`);
}

/**
 * PNG indexado de 1 bit (2 cores: 0 transparente, 1 branco opaco). O canvas só exporta RGBA de 32 bits;
 * para uma máscara isso é ~8× maior que o necessário.
 */
function pngIndexado1Bit(largura, altura, bits) {
  const bytesPorLinha = Math.ceil(largura / 8);
  const cru = Buffer.alloc((bytesPorLinha + 1) * altura);
  for (let y = 0; y < altura; y++) {
    const ini = y * (bytesPorLinha + 1); // byte 0 da linha = filtro 0 (nenhum)
    for (let x = 0; x < largura; x++) if (bits[y * largura + x]) cru[ini + 1 + (x >> 3)] |= 0x80 >> (x & 7);
  }
  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(largura, 0);
  cabecalho.writeUInt32BE(altura, 4);
  cabecalho.set([1, 3, 0, 0, 0], 8); // 1 bit, tipo 3 (paleta), compressão, filtro e entrelaçamento padrão
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco('IHDR', cabecalho),
    bloco('PLTE', Buffer.from([0, 0, 0, 255, 255, 255])),
    bloco('tRNS', Buffer.from([0])), // cor 0 transparente; cor 1 opaca
    bloco('IDAT', deflateSync(cru, { level: 9 })),
    bloco('IEND', Buffer.alloc(0)),
  ]);
}

function bloco(tipo, dados) {
  const tamanho = Buffer.alloc(4);
  tamanho.writeUInt32BE(dados.length);
  const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dados]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corpo));
  return Buffer.concat([tamanho, corpo, crc]);
}

function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return ~c >>> 0;
}
