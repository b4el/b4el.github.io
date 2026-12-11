// Codificador PNG mínimo (RGBA 8 bits, sem dependências) para os geradores de pixel art.
import { deflateSync } from 'node:zlib';

function crc32(b: Buffer): number {
  let c = ~0;
  for (const x of b) {
    c ^= x;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return ~c >>> 0;
}

function bloco(tipo: string, dados: Buffer): Buffer {
  const tamanho = Buffer.alloc(4);
  tamanho.writeUInt32BE(dados.length);
  const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dados]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corpo));
  return Buffer.concat([tamanho, corpo, crc]);
}

/** rgba: largura × altura × 4 bytes, linha a linha. */
export function png(largura: number, altura: number, rgba: Buffer): Buffer {
  const linha = largura * 4 + 1;
  const cru = Buffer.alloc(linha * altura);
  for (let y = 0; y < altura; y++) rgba.copy(cru, y * linha + 1, y * largura * 4, (y + 1) * largura * 4);
  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(largura, 0);
  cabecalho.writeUInt32BE(altura, 4);
  cabecalho.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', cabecalho),
    bloco('IDAT', deflateSync(cru, { level: 9 })),
    bloco('IEND', Buffer.alloc(0)),
  ]);
}

/** Pinta uma grade de chaves de cor (null = transparente) em escala inteira e devolve o PNG. */
export function gradeParaPng(grade: (string | null)[][], cores: Record<string, string>, escala = 1): Buffer {
  const h = grade.length;
  const w = grade[0]!.length;
  const buf = Buffer.alloc(w * escala * h * escala * 4);
  for (let y = 0; y < h * escala; y++) {
    for (let x = 0; x < w * escala; x++) {
      const k = grade[Math.floor(y / escala)]![Math.floor(x / escala)];
      if (!k) continue;
      const cor = cores[k];
      if (!cor) throw new Error(`Cor desconhecida "${k}".`);
      const i = (y * w * escala + x) * 4;
      buf.set([1, 3, 5].map((p) => parseInt(cor.slice(p, p + 2), 16)), i);
      buf[i + 3] = 255;
    }
  }
  return png(w * escala, h * escala, buf);
}
