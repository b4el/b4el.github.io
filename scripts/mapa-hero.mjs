// Gera public/mapa-hero.png: o mapa-múndi atrás do hero, montado com peças do Kenney 1-Bit Pack (CC0).
// O PNG é uma máscara (peças opacas, resto transparente) em 1× (ladrilho de 16 px); o CSS amplia 2× com
// image-rendering: pixelated, então cada pixel vira um bloco nítido de 2 px (e o arquivo fica 4× menor).
// A cor vem do CSS (token --mapa), então o mesmo arquivo serve aos dois temas.
//
// Uso: node scripts/mapa-hero.mjs <caminho do colored-transparent_packed.png do 1-Bit Pack>
// (o pacote é baixado de https://kenney.nl/assets/1-bit-pack; não fica no repositório).
//
// O mapa tem 64 × 23 células (32 px na tela), centralizado no topo do hero. As caixas do hero ocupam o meio;
// toda peça precisa cair numa REGIÃO LIVRE (medida em 1024, 1280, 1440 e 1920 px, PT e EN), senão o script
// para. O teste tests/visual.spec.ts confere no navegador que nenhuma peça fica embaixo de uma caixa.
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const folha = process.argv[2];
if (!folha) {
  console.error('Informe o caminho do tilesheet: node scripts/mapa-hero.mjs <colored-transparent_packed.png>');
  process.exit(1);
}

const COLUNAS = 64;
const LINHAS = 23;
const LADO = 16;

/** Regiões sem caixa em nenhuma largura medida: [coluna inicial, coluna final, linha inicial, linha final]. */
const REGIOES_LIVRES = [
  [0, 63, 0, 1], // faixa de cima
  [0, 13, 0, 22], // margem esquerda
  [50, 63, 0, 22], // margem direita
  [37, 49, 2, 7], // canto acima da caixa "Press Start"
];
const livre = (c, l) => REGIOES_LIVRES.some(([c0, c1, l0, l1]) => c >= c0 && c <= c1 && l >= l0 && l <= l1);

// Peças (coluna, linha) no tilesheet de 16 px.
const P = {
  grama: [[5, 0], [6, 0], [7, 0]],
  arvore: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]],
  lagoa: [12, 4],
  reta: [14, 4],
  curva: [15, 4],
  castelo: [5, 19],
  casa: [1, 20],
  bandeira: [17, 8],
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
  if (!livre(c, l)) throw new Error(`Peça em (${c}, ${l}) cairia embaixo de uma caixa do hero.`);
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
estrada([[0, 1], [44, 1], [44, 4]]);
// Ramal: desce pela margem esquerda até uma casa.
estrada([[12, 1], [12, 15]]);

for (let l = 0; l < LINHAS; l++) {
  for (let c = 0; c < COLUNAS; c++) {
    const d = ligacoes[l][c];
    if (!d.size) continue;
    const tem = (k) => d.has(k);
    const vertical = tem('N') || tem('S');
    const horizontal = tem('L') || tem('O');
    if (vertical && horizontal && d.size === 2) {
      // Curva: a peça original liga leste e sul; gira para os outros casos.
      const rot = tem('L') && tem('S') ? 0 : tem('S') && tem('O') ? 90 : tem('O') && tem('N') ? 180 : 270;
      colocar(c, l, P.curva, rot);
    } else {
      colocar(c, l, P.reta, horizontal && !vertical ? 90 : 0);
    }
  }
}
// Cruzamento do ramal com a estrada principal: fica reta horizontal (o ramal "sai" de baixo dela).
grade[1][12] = { peca: P.reta, rot: 90 };

colocar(44, 4, P.castelo);
colocar(12, 16, P.casa);
colocar(40, 3, P.bandeira);
colocar(22, 0, P.bandeira);
colocar(53, 10, P.lagoa);
colocar(55, 11, P.lagoa);

// Bosques nas margens (mais denso perto do centro de cada bosque) e grama espalhada.
const bosques = [[4, 6], [8, 20], [59, 5], [56, 18], [48, 6]];
for (let l = 0; l < LINHAS; l++) {
  for (let c = 0; c < COLUNAS; c++) {
    if (grade[l][c] || !livre(c, l)) continue;
    if (ligacoes[l][c].size) continue;
    const perto = Math.min(...bosques.map(([bc, bl]) => Math.hypot(c - bc, l - bl)));
    const vizinhoEstrada = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(
      ([dc, dl]) => ligacoes[l + dl]?.[c + dc]?.size,
    );
    if (!vizinhoEstrada && rnd() < Math.max(0, 0.8 - perto * 0.2)) {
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

const bytes = pngIndexado1Bit(png.largura, png.altura, png.bits);
writeFileSync(new URL('../public/mapa-hero.png', import.meta.url), bytes);
console.log(`public/mapa-hero.png: ${png.largura}×${png.altura} px, ${(bytes.length / 1024).toFixed(1)} KB`);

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
