// Gera o fundo da seção Ficha: o "quarto do personagem", montado com peças do Kenney 1-Bit Pack (CC0).
// Duas paredes de pedra (com janelas e porta) nas margens do site e os móveis entre a parede e as caixas:
// estantes, cama, baú, mesa, velas, barril… Do lado de fora das paredes, um pouco de grama e árvores
// (só aparecem em telas largas). Sai um PNG só, máscara de 1 bit em 1× (ladrilho de 16 px), que o CSS
// amplia 2× (pixelated) e centraliza no topo da seção, pintado com o token --quarto nos dois temas.
//
// Uso: node scripts/quarto.mjs <caminho do colored-transparent_packed.png do 1-Bit Pack>
//
// A grade tem 64 × 46 células de 32 px na tela (2048 px de largura, centralizada como o mapa do hero).
// O conteúdo do site (72rem − 2 × 2rem = 1088 px = 34 células) ocupa as colunas 15–48. Com uma célula de
// folga de cada lado — e a sombra de 4 px das caixas à direita —, as peças só podem ir nas colunas 0–13 e
// 51–63. O CSS só mostra o quarto a partir de 88rem (1408 px), quando a parede e os móveis cabem inteiros.
// O teste tests/visual.spec.ts confere essa folga no navegador.
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const folha = process.argv[2];
if (!folha) {
  console.error('Informe o caminho do tilesheet: node scripts/quarto.mjs <colored-transparent_packed.png>');
  process.exit(1);
}

const COLUNAS = 64;
const LINHAS = 46;
const LADO = 16;
const livre = (c) => (c >= 0 && c <= 13) || (c >= 51 && c <= 63);

// Peças (coluna, linha) no tilesheet de 16 px.
const P = {
  parede: [0, 13],
  janela: [0, 12],
  porta: [3, 9],
  estante: [3, 7],
  estante2: [4, 7],
  armario: [5, 7],
  escrivaninha: [2, 7],
  mesa: [6, 7],
  camaCabeceira: [5, 8],
  camaPe: [6, 8],
  bau: [8, 6],
  vela: [3, 15],
  candelabro: [5, 15],
  barril: [13, 13],
  sofa: [14, 9],
  bandeira: [17, 8],
  grama: [[5, 0], [6, 0], [7, 0]],
  arvore: [[0, 1], [1, 1], [2, 1], [3, 1]],
};

let semente = 2026;
const rnd = () => {
  semente = (semente + 0x6d2b79f5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const grade = Array.from({ length: LINHAS }, () => Array(COLUNAS).fill(null));
const colocar = (c, l, peca) => {
  if (!livre(c)) throw new Error(`Peça na coluna ${c} ficaria a menos de uma célula das caixas.`);
  grade[l][c] = { peca, rot: 0 };
};

// Paredes: esquerda na coluna 10, direita na 53, com janelas e uma porta em cada.
for (const [col, janelas, porta] of [
  [10, [6, 30], 19],
  [53, [9, 35], 24],
]) {
  for (let l = 0; l < LINHAS; l++) {
    colocar(col, l, janelas.includes(l) ? P.janela : l === porta ? P.porta : P.parede);
  }
}

// Móveis do lado de dentro (esquerda: colunas 11–13; direita: 51–52).
const moveis = [
  [11, 3, P.estante], [12, 3, P.estante2], [13, 3, P.vela],
  [11, 9, P.camaCabeceira], [12, 9, P.camaPe],
  [13, 14, P.bau],
  [11, 22, P.escrivaninha], [12, 22, P.candelabro],
  [13, 27, P.barril],
  [11, 33, P.armario], [12, 33, P.vela],
  [11, 40, P.estante], [12, 40, P.estante2],
  [51, 4, P.mesa], [52, 4, P.vela],
  [51, 12, P.sofa],
  [52, 17, P.barril],
  [51, 21, P.bau],
  [52, 29, P.candelabro],
  [51, 31, P.escrivaninha],
  [51, 39, P.estante], [52, 39, P.estante2],
  [52, 43, P.bandeira],
];
for (const [c, l, peca] of moveis) colocar(c, l, peca);

// Lado de fora: grama e algumas árvores (colunas 2–8 e 55–61, só em telas largas).
for (let l = 1; l < LINHAS - 1; l++) {
  for (const faixa of [[2, 8], [55, 61]]) {
    for (let c = faixa[0]; c <= faixa[1]; c++) {
      const r = rnd();
      if (r < 0.035) colocar(c, l, P.arvore[Math.floor(rnd() * P.arvore.length)]);
      else if (r < 0.1) colocar(c, l, P.grama[Math.floor(rnd() * P.grama.length)]);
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

const bytes = pngIndexado1Bit(png.largura, png.altura, png.bits);
writeFileSync(new URL('../public/quarto.png', import.meta.url), bytes);
console.log(`public/quarto.png: ${png.largura}×${png.altura} px, ${(bytes.length / 1024).toFixed(1)} KB`);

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
