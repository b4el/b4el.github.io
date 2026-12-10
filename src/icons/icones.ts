// Ponto único para desenhar qualquer ícone do site, venha ele de uma grade de caracteres
// (sprites.ts: próprios + Kenney) ou do pixelarticons (interface).
import { CORES_AVATAR, sprites, spriteParaRetangulos, validarEscala, type NomeSprite, type Retangulo } from './sprites';
import { pixelarticons, type NomePixelarticon } from './pixelarticons';

export type NomeIcone = NomeSprite | NomePixelarticon;

/** Grade do pixelarticons: 24×24 com traço de 2 unidades. */
const GRADE_PIXELARTICONS = 24;

export function ehPixelarticon(nome: NomeIcone): nome is NomePixelarticon {
  return nome in pixelarticons;
}

/** Lado da grade do ícone (12 ou 16 nas grades próprias, 24 no pixelarticons). */
export function ladoGrade(nome: NomeIcone): number {
  if (ehPixelarticon(nome)) return GRADE_PIXELARTICONS;
  const linhas = sprites[nome];
  return Math.max(linhas[0]!.length, linhas.length);
}

export interface DesenhoIcone {
  largura: number;
  altura: number;
  viewBox: string;
  /** Grades de caracteres: retângulos de 1 pixel de altura. */
  retangulos: Retangulo[];
  /** pixelarticons: um caminho preenchido com currentColor. */
  caminho?: string;
  /** Ícones de interface seguem a cor do texto em volta (classe sprite-ui). */
  interface: boolean;
}

/** Desenha o ícone no tamanho pedido; quebra o build se a escala não for inteira. */
export function desenharIcone(nome: NomeIcone, tamanho: number): DesenhoIcone {
  if (ehPixelarticon(nome)) {
    if (tamanho % GRADE_PIXELARTICONS !== 0) {
      throw new Error(`Ícone "${nome}" (grade ${GRADE_PIXELARTICONS}) com tamanho ${tamanho}px: use um múltiplo de ${GRADE_PIXELARTICONS}.`);
    }
    return {
      largura: tamanho,
      altura: tamanho,
      viewBox: `0 0 ${GRADE_PIXELARTICONS} ${GRADE_PIXELARTICONS}`,
      retangulos: [],
      caminho: pixelarticons[nome],
      interface: true,
    };
  }
  validarEscala(nome, tamanho);
  const { largura, altura, retangulos } = spriteParaRetangulos(nome);
  const escala = tamanho / Math.max(largura, altura);
  return {
    largura: largura * escala,
    altura: altura * escala,
    viewBox: `0 0 ${largura} ${altura}`,
    retangulos,
    interface: false,
  };
}

/** Pálpebras do avatar: os olhos (primeira linha com 'e') pintados com a cor da pele. */
export function palpebras(nome: NomeSprite): Retangulo[] {
  const linhas = sprites[nome];
  const y = linhas.findIndex((l) => l.includes('e'));
  if (y < 0) return [];
  return [...linhas[y]!].flatMap((ch, x) => (ch === 'e' ? [{ x, y, w: 1, cor: CORES_AVATAR.pele }] : []));
}
