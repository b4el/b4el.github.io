// Gera os fundos das seções Inventário, Grimório, Jornada e Taverna, no mesmo esquema do quarto da Ficha
// (scripts/quarto.mjs): peças do Kenney 1-Bit Pack (CC0) só nas margens do site, viradas em máscara de 1 bit
// em 1× (ladrilho de 16 px), que o CSS amplia 2× (pixelated), centraliza no topo da seção e pinta com o
// token --quarto nos dois temas. Só aparecem a partir de 88rem (1408 px), como o quarto.
//
//   Inventário → armaria (paredes de tijolo, suportes com armas, escudos, poções, baús)
//   Grimório   → biblioteca do mago (estantes, velas, caveira, ampulheta, caldeirão; estrelas do lado de fora)
//   Jornada    → estrada ao ar livre (estrada contínua com curvas na borda do conteúdo, barracas, fogueiras, placas)
//   Taverna    → taverna (paredes de pedra, mesas, barris, comida, lareira)
//
// Uso: node scripts/cenarios.mjs <caminho do colored-transparent_packed.png do 1-Bit Pack>
//
// Mesma grade do quarto: 64 colunas de 32 px na tela (2048 px). O conteúdo ocupa as colunas 15–48; as peças
// só podem ir nas colunas 0–13 e 51–63 (uma célula de folga, mais a sombra de 4 px das caixas à direita).
// O teste tests/cenarios.spec.ts confere essa folga no navegador, a partir dos pixels de cada PNG.
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const folha = process.argv[2];
if (!folha) {
  console.error('Informe o caminho do tilesheet: node scripts/cenarios.mjs <colored-transparent_packed.png>');
  process.exit(1);
}

const COLUNAS = 64;
const LADO = 16;
const livre = (c) => (c >= 0 && c <= 13) || (c >= 51 && c <= 63);

// Peças (coluna, linha) no tilesheet de 16 px.
const P = {
  pedra: [0, 13],
  janela: [0, 12],
  porta: [3, 9],
  tijolo: [6, 11],
  estante: [3, 7],
  estante2: [4, 7],
  armario: [5, 7],
  escrivaninha: [2, 7],
  mesa: [6, 7],
  bau: [8, 6],
  barril: [13, 13],
  vela: [3, 15],
  candelabro: [5, 15],
  bandeira: [17, 7],
  placa: [0, 7],
  cerca: [1, 3],
  // armaria
  espadas: [[32, 7], [33, 7], [34, 8], [35, 7]],
  machados: [[37, 7], [38, 8], [41, 8]],
  escudos: [[37, 3], [38, 3], [39, 3], [40, 4]],
  arcos: [[37, 5], [38, 5], [39, 5]],
  elmos: [[33, 0], [34, 0]],
  pocoes: [[39, 11], [40, 11], [41, 11], [32, 13], [33, 13], [34, 13]],
  bolsa: [45, 4],
  moedas: [41, 4],
  coroa: [43, 2],
  chave: [33, 11],
  // biblioteca do mago
  caveira: [35, 11],
  ampulheta: [40, 12],
  pergaminho: [33, 15],
  mapa: [32, 15],
  livro: [45, 5],
  caldeirao: [5, 14],
  teia: [2, 15],
  estrelas: [[30, 12], [31, 12], [29, 12]],
  // ar livre
  grama: [[5, 0], [6, 0], [7, 0]],
  arvore: [[0, 1], [1, 1], [2, 1], [3, 1]],
  // Estrada de linha dupla: reta vertical e curva "┌" (direita + baixo); as outras saem por rotação.
  estrada: [14, 4],
  curva: [15, 4],
  barraca: [[18, 10], [19, 10]],
  fogueira: [14, 10],
  // taverna
  fogo: [15, 10],
  comida: [[33, 16], [34, 16], [33, 18], [34, 20]],
  garrafa: [33, 19],
};

const sorteio = (semente) => () => {
  semente = (semente + 0x6d2b79f5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function novaGrade(linhas) {
  const grade = Array.from({ length: linhas }, () => Array(COLUNAS).fill(null));
  const colocar = (c, l, peca, rot = 0) => {
    if (!livre(c)) throw new Error(`Peça na coluna ${c} ficaria a menos de uma célula das caixas.`);
    if (l < 0 || l >= linhas) return;
    grade[l][c] = { peca, rot };
  };
  return { grade, colocar };
}

const escolher = (rnd, lista) => lista[Math.floor(rnd() * lista.length)];

/** Paredes nas colunas 10 e 53, com janelas e uma porta, como o quarto. */
function paredes(colocar, linhas, peca, rnd) {
  for (const col of [10, 53]) {
    const porta = 3 + Math.floor(rnd() * Math.max(1, linhas - 6));
    for (let l = 0; l < linhas; l++) {
      const janela = l % 9 === (col === 10 ? 4 : 7);
      colocar(col, l, l === porta ? P.porta : janela ? P.janela : peca);
    }
  }
}

/** Distribui grupos de peças por linhas, alternando os dois lados de dentro (11–13 e 51–52). */
function mobiliar(colocar, linhas, grupos, passo) {
  let lEsq = 2;
  let lDir = 4;
  grupos.forEach((grupo, i) => {
    if (i % 2 === 0) {
      grupo.slice(0, 3).forEach((peca, k) => colocar(11 + k, lEsq, peca));
      lEsq += passo;
    } else {
      grupo.slice(0, 2).forEach((peca, k) => colocar(51 + k, lDir, peca));
      lDir += passo;
    }
  });
  if (lEsq > linhas + passo || lDir > linhas + passo) throw new Error('Grupos demais para a altura do cenário.');
}

/** Salpica peças do lado de fora das paredes (colunas 2–8 e 55–61, só em telas largas). */
function lado_de_fora(colocar, linhas, rnd, pecas, densidade) {
  for (let l = 1; l < linhas - 1; l++) {
    for (const [a, b] of [[2, 8], [55, 61]]) {
      for (let c = a; c <= b; c++) if (rnd() < densidade) colocar(c, l, escolher(rnd, pecas));
    }
  }
}

const CENARIOS = {
  inventario(linhas) {
    const rnd = sorteio(11);
    const { grade, colocar } = novaGrade(linhas);
    paredes(colocar, linhas, P.tijolo, rnd);
    const grupos = [];
    const n = Math.floor((linhas - 2) / 5) * 2;
    for (let i = 0; i < n; i++) {
      grupos.push(
        [
          [escolher(rnd, P.espadas), escolher(rnd, P.espadas), escolher(rnd, P.machados)],
          [escolher(rnd, P.escudos), escolher(rnd, P.escudos)],
          [escolher(rnd, P.pocoes), escolher(rnd, P.pocoes), escolher(rnd, P.pocoes)],
          [P.bau, P.moedas],
          [escolher(rnd, P.arcos), escolher(rnd, P.arcos), escolher(rnd, P.elmos)],
          [P.armario, P.bolsa],
          [P.barril, P.chave, P.coroa],
        ][i % 7],
      );
    }
    mobiliar(colocar, linhas, grupos, 5);
    lado_de_fora(colocar, linhas, rnd, [...P.grama, ...P.grama, ...P.arvore], 0.06);
    return grade;
  },
  grimorio(linhas) {
    const rnd = sorteio(7);
    const { grade, colocar } = novaGrade(linhas);
    paredes(colocar, linhas, P.pedra, rnd);
    const grupos = [
      [P.estante, P.estante2, P.vela],
      [P.estante, P.estante2],
      [P.caveira, P.candelabro, P.livro],
      [P.caldeirao, escolher(rnd, P.pocoes)],
      [P.escrivaninha, P.pergaminho, P.ampulheta],
      [P.estante, P.estante2],
      [P.estante, P.estante2, P.teia],
      [P.mapa, P.vela],
      [P.livro, escolher(rnd, P.pocoes), P.vela],
      [P.ampulheta, P.caveira],
    ];
    mobiliar(colocar, linhas, grupos.slice(0, Math.floor((linhas - 2) / 4) * 2), 4);
    lado_de_fora(colocar, linhas, rnd, P.estrelas, 0.045);
    return grade;
  },
  jornada(linhas) {
    const rnd = sorteio(3);
    const { grade, colocar } = novaGrade(linhas);
    // Uma estrada contínua de cada lado, colada na borda do conteúdo (o que aparece a partir de 1408 px).
    // Ela desce reta e, de tempos em tempos, desvia duas colunas para um lado e depois volta, com curvas
    // que se encaixam: ┘ e ┌ para ir à esquerda, └ e ┐ para voltar (rotação de 90° em sentido horário).
    for (const [perto, longe] of [[12, 10], [51, 53]]) {
      const desvios = [6, 13, 21, 28, 34].map((l) => l + Math.floor(rnd() * 2));
      let c = perto;
      for (let l = 0; l < linhas; l++) {
        if (desvios.includes(l)) {
          const destino = c === perto ? longe : perto;
          const paraEsquerda = destino < c;
          const meio = (c + destino) / 2;
          // Sai da coluna atual (vindo de cima) para o lado do destino.
          colocar(c, l, P.curva, paraEsquerda ? 180 : 270);
          colocar(meio, l, P.estrada, 90);
          // Chega na coluna de destino e segue para baixo.
          colocar(destino, l, P.curva, paraEsquerda ? 0 : 90);
          c = destino;
        } else {
          colocar(c, l, P.estrada);
        }
      }
    }
    // Acampamentos, placas e bandeiras à beira da estrada (só em casas livres).
    const pontos = [
      [13, 2, P.placa],
      [9, 9, P.barraca[0]],
      [9, 10, P.fogueira],
      [13, 16, P.cerca],
      [9, 24, P.placa],
      [13, 31, P.barraca[1]],
      [13, 32, P.fogueira],
      [9, 37, P.bandeira],
      [54, 3, P.bandeira],
      [52, 9, P.barraca[0]],
      [52, 10, P.fogueira],
      [54, 18, P.placa],
      [52, 25, P.barril],
      [54, 30, P.barraca[1]],
      [54, 31, P.fogueira],
      [52, 37, P.bau],
    ];
    for (const [c, l, peca] of pontos) if (grade[l] && !grade[l][c]) colocar(c, l, peca);
    // Árvores e grama: mais perto do conteúdo, mais ralas nas pontas (que só aparecem em telas largas).
    for (let l = 0; l < linhas; l++) {
      for (const [a, b] of [[0, 13], [51, 63]]) {
        for (let c = a; c <= b; c++) {
          if (grade[l][c]) continue;
          const perto = (c >= 8 && c <= 13) || (c >= 51 && c <= 56);
          const r = rnd();
          if (r < (perto ? 0.07 : 0.05)) colocar(c, l, escolher(rnd, P.arvore));
          else if (r < (perto ? 0.16 : 0.1)) colocar(c, l, escolher(rnd, P.grama));
        }
      }
    }
    return grade;
  },
  taverna(linhas) {
    const rnd = sorteio(5);
    const { grade, colocar } = novaGrade(linhas);
    paredes(colocar, linhas, P.pedra, rnd);
    const grupos = [
      [P.barril, P.barril, P.vela],
      [P.mesa, escolher(rnd, P.comida)],
      [P.fogo, P.fogueira, P.candelabro],
      [P.barril, P.garrafa],
      [P.mesa, escolher(rnd, P.comida), escolher(rnd, P.comida)],
      [P.mesa, P.garrafa],
      [P.bau, P.barril],
      [P.escrivaninha, P.candelabro],
    ];
    mobiliar(colocar, linhas, grupos.slice(0, Math.floor((linhas - 2) / 4) * 2), 4);
    lado_de_fora(colocar, linhas, rnd, [...P.grama, ...P.arvore], 0.08);
    return grade;
  },
};

// Linhas de 32 px na tela: a altura da seção (medida a 1408–1920 px, PT e EN) com folga.
const ALTURAS = { inventario: 60, grimorio: 27, jornada: 40, taverna: 20 };

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
const imagem = `data:image/png;base64,${readFileSync(folha).toString('base64')}`;
for (const [nome, linhas] of Object.entries(ALTURAS)) {
  const grade = CENARIOS[nome](linhas);
  const png = await pagina.evaluate(
    async ({ imagem, grade, LADO }) => {
      const img = new Image();
      img.src = imagem;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = grade[0].length * LADO;
      cv.height = grade.length * LADO;
      const ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      grade.forEach((linha, l) =>
        linha.forEach((cel, c) => {
          if (!cel) return;
          ctx.save();
          ctx.translate(c * LADO + LADO / 2, l * LADO + LADO / 2);
          ctx.rotate((cel.rot * Math.PI) / 180);
          ctx.drawImage(img, cel.peca[0] * 16, cel.peca[1] * 16, 16, 16, -LADO / 2, -LADO / 2, LADO, LADO);
          ctx.restore();
        }),
      );
      const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
      const bits = new Array(cv.width * cv.height);
      for (let i = 0; i < bits.length; i++) bits[i] = data[i * 4 + 3] > 0 ? 1 : 0;
      return { largura: cv.width, altura: cv.height, bits };
    },
    { imagem, grade, LADO },
  );
  const bytes = pngIndexado1Bit(png.largura, png.altura, png.bits);
  writeFileSync(new URL(`../public/cenario-${nome}.png`, import.meta.url), bytes);
  console.log(`public/cenario-${nome}.png: ${png.largura}×${png.altura} px, ${(bytes.length / 1024).toFixed(1)} KB`);
}
await navegador.close();

/** PNG indexado de 1 bit (2 cores: 0 transparente, 1 branco opaco); igual ao de scripts/quarto.mjs. */
function pngIndexado1Bit(largura, altura, bits) {
  const bytesPorLinha = Math.ceil(largura / 8);
  const cru = Buffer.alloc((bytesPorLinha + 1) * altura);
  for (let y = 0; y < altura; y++) {
    const ini = y * (bytesPorLinha + 1);
    for (let x = 0; x < largura; x++) if (bits[y * largura + x]) cru[ini + 1 + (x >> 3)] |= 0x80 >> (x & 7);
  }
  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(largura, 0);
  cabecalho.writeUInt32BE(altura, 4);
  cabecalho.set([1, 3, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco('IHDR', cabecalho),
    bloco('PLTE', Buffer.from([0, 0, 0, 255, 255, 255])),
    bloco('tRNS', Buffer.from([0])),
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
