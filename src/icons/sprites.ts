// Ícones pixel art desenhados como grade de caracteres: ORIGINAIS deste projeto, menos os três
// marcados "Kenney" (Kenney 1-Bit Pack, CC0, recoloridos com a paleta e com contorno).
// Os ícones de interface vêm do pixelarticons (src/icons/pixelarticons.ts).
// Legenda das cores:
//   '.' transparente   '#' contorno (currentColor)   'a' âmbar (acento)
//   'w' claro (creme)  'c' ciano   'g' verde
//   Avatar: 'h' cabelo, 's' pele, 'e' olhos/boca, 't' camisa
// Cada linha de um sprite precisa ter a mesma largura (validado em spriteParaRetangulos).

export const sprites = {
  espada: [
    '.........###',
    '........#aa#',
    '.......#aa#.',
    '......#aa#..',
    '.#...#aa#...',
    '..#.#aa#....',
    '...#aa#.....',
    '...##a#.....',
    '..#..##.....',
    '.##.........',
    '##..........',
    '#...........',
  ],
  bau: [
    '............',
    '..########..',
    '.#aaaaaaaa#.',
    '#aaaaaaaaaa#',
    '############',
    '#aaaa##aaaa#',
    '#aaa#ww#aaa#',
    '#aaaa##aaaa#',
    '#aaaaaaaaaa#',
    '#aaaaaaaaaa#',
    '############',
    '............',
  ],
  caneca: [
    '............',
    '..w.w.w.....',
    '.wwwwwww....',
    '.#######....',
    '.#aaaaa####.',
    '.#aaaaa#..#.',
    '.#aaaaa#..#.',
    '.#aaaaa#..#.',
    '.#aaaaa####.',
    '.#aaaaa#....',
    '.#######....',
    '............',
  ],
  check: [
    '............',
    '............',
    '..........##',
    '.........##.',
    '........##..',
    '.......##...',
    '##....##....',
    '.##..##.....',
    '..####......',
    '...##.......',
    '............',
    '............',
  ],
  ampulheta: [
    '.##########.',
    '.#........#.',
    '..#aaaaaa#..',
    '...#aaaa#...',
    '....#aa#....',
    '.....##.....',
    '.....##.....',
    '....#..#....',
    '...#..a.#...',
    '..#.aaaa.#..',
    '.#aaaaaaaa#.',
    '.##########.',
  ],
  trofeu: [
    '.##########.',
    '#.#aaaaaa#.#',
    '#.#aaaaaa#.#',
    '.##aaaaaa##.',
    '...#aaaa#...',
    '....#aa#....',
    '.....##.....',
    '.....##.....',
    '....####....',
    '...#aaaa#...',
    '...######...',
    '............',
  ],
  estrela: [
    '.....##.....',
    '....#aa#....',
    '....#aa#....',
    '####aaaa####',
    '#aaaaaaaaaa#',
    '.#aaaaaaaa#.',
    '..#aaaaaa#..',
    '..#aaaaaa#..',
    '.#aaa##aaa#.',
    '.#aa#..#aa#.',
    '#a##....##a#',
    '##........##',
  ],
  cadeado: [
    '............',
    '....####....',
    '...#....#...',
    '...#....#...',
    '...#....#...',
    '..########..',
    '..#wwwwww#..',
    '..#www#ww#..',
    '..#www#ww#..',
    '..#wwwwww#..',
    '..########..',
    '............',
  ],
  curriculo: [
    '.#########..',
    '#w#wwwwwww#.',
    '.#wwwwwwww#.',
    '.#w#####ww#.',
    '.#wwwwwwww#.',
    '.#w####www#.',
    '.#wwwaawww#.',
    '.#wwwaawww#.',
    '.#wwaaaaww#.',
    '.#wwwaawww#.',
    '.##########.',
    '............',
  ],
  pergaminho: [
    '.#########..',
    '#w#wwwwwww#.',
    '##wwwwwwww#.',
    '.#w#####ww#.',
    '.#wwwwwwww#.',
    '.#w######w#.',
    '.#wwwwwwww#.',
    '.#w####www#.',
    '.#wwwwwwww#.',
    '.#wwwwwwww##',
    '..#########.',
    '............',
  ],
  gema: [
    '............',
    '...######...',
    '..#wwgggg#..',
    '.#wwgggggg#.',
    '############',
    '.#gggggggg#.',
    '..#gggggg#..',
    '...#gggg#...',
    '....#gg#....',
    '.....##.....',
    '............',
    '............',
  ],
  banco: [
    '............',
    '..########..',
    '.#wwwwwwww#.',
    '.##wwwwww##.',
    '.#c######c#.',
    '.#cccccccc#.',
    '.##cccccc##.',
    '.#c######c#.',
    '.#cccccccc#.',
    '.##cccccc##.',
    '..########..',
    '............',
  ],
  escudo: [
    '.##########.',
    '#aaaaaaaaaa#',
    '#aaaa##aaaa#',
    '#aaaa##aaaa#',
    '#a########a#',
    '#a########a#',
    '#aaaa##aaaa#',
    '#aaaa##aaaa#',
    '.#aaa##aaa#.',
    '..#aa##aa#..',
    '...#aaaa#...',
    '....####....',
  ],
  bigorna: [
    '............',
    '............',
    '...#########',
    '####wwwwwww#',
    '.###wwwwwww#',
    '....#wwwww#.',
    '.....#www#..',
    '.....#www#..',
    '....#wwwww#.',
    '...#########',
    '............',
    '............',
  ],
  orbe: [
    '............',
    '...######...',
    '..#cccccc#..',
    '.#cwwccccc#.',
    '.#cwcccccc#.',
    '.#cccccccc#.',
    '.#cccccccc#.',
    '..#cccccc#..',
    '...######...',
    '..#aaaaaa#..',
    '.##########.',
    '............',
  ],
  moeda: [
    '............',
    '...######...',
    '..#aaaaaa#..',
    '.#aawaaaaa#.',
    '.#awaa##aa#.',
    '.#aaa#aaaa#.',
    '.#aaaa#aaa#.',
    '.#aa##aaaa#.',
    '.#aaaaaaaa#.',
    '..#aaaaaa#..',
    '...######...',
    '............',
  ],
  // Grimório (rodada 12): livro fechado de capa âmbar, lombada à esquerda, páginas embaixo e gema ciano. Próprio.
  grimorio: [
    '..########..',
    '.#a#aaaaaa#.',
    '.#a#aaaaaa#.',
    '.#a#aa##aa#.',
    '.#a#a#cw#a#.',
    '.#a#a#cc#a#.',
    '.#a#aa##aa#.',
    '.#a#aaaaaa#.',
    '.#a#aaaaaa#.',
    '.#a########.',
    '.#wwwwwwww#.',
    '..########..',
  ],
  // Lupa (passo "Revisar" do Grimório). Próprio.
  lupa: [
    '............',
    '...#####....',
    '..#wwwww#...',
    '.#wcccccw#..',
    '.#wcwcccw#..',
    '.#wcccccw#..',
    '.#wcccccw#..',
    '..#wwwww#...',
    '...######...',
    '.......#a#..',
    '........#a#.',
    '.........##.',
  ],
  // Bandeira fincada (passo "Produção" do Grimório). Próprio.
  bandeira: [
    '.##.........',
    '.#w######...',
    '.#waaaaaa#..',
    '.#waaaaaaa#.',
    '.#waaaaaa#..',
    '.#w######...',
    '.#w#........',
    '.#w#........',
    '.#w#........',
    '.#w#........',
    '############',
    '............',
  ],
  checkP: [
    '........',
    '.......#',
    '......##',
    '#....##.',
    '##..##..',
    '.####...',
    '..##....',
    '........',
  ],
  ampulhetaP: [
    '########',
    '.#aaaa#.',
    '..#aa#..',
    '...##...',
    '...##...',
    '..#..#..',
    '.#aaaa#.',
    '########',
  ],
  estrelaP: [
    '...##...',
    '...##...',
    '########',
    '.######.',
    '..####..',
    '.##..##.',
    '##....##',
    '........',
  ],
  // Seta do botão "cursor do sistema" (própria).
  cursorSeta: [
    '..#.........',
    '..##........',
    '..#w#.......',
    '..#ww#......',
    '..#www#.....',
    '..#wwww#....',
    '..#wwwww#...',
    '..#www###...',
    '..#w#w#.....',
    '..##.#w#....',
    '..#..#w#....',
    '......##....',
  ],
  // Kenney 1-Bit Pack, ladrilho (coluna 35, linha 7); recolorido e com contorno. CC0.
  espadaKenney: [
    '.............##.',
    '............#ww#',
    '...........#www#',
    '..........#www#.',
    '.........#www#..',
    '........#www#...',
    '.......#www#....',
    '..#...#www#.....',
    '.#a#.#aaw#......',
    '..#a#aaa#.......',
    '...#a#a#........',
    '..#aaa#.........',
    '.#a#a#a#........',
    '#a#a#.#a#.......',
    '#aa#...#........',
    '.##.............',
  ],
  // Kenney 1-Bit Pack, ladrilho (coluna 34, linha 0); recolorido e com contorno. CC0.
  elmoKenney: [
    '......####......',
    '....##wwww##....',
    '...#wwaaaaww#...',
    '..#waaaaaaaaw#..',
    '..#aaaaaaaaaa#..',
    '.#waaaaaaaaaaw#.',
    '.#a##########a#.',
    '.#awwwwwwwwwwa#.',
    '.#aa###aa###aa#.',
    '.#aa#.#aa#.#aa#.',
    '.#aaw##aa##waa#.',
    '..#a#..##..#a#..',
    '..#a#......#a#..',
    '..#a#......#a#..',
    '...#w#....#w#...',
    '....#......#....',
  ],
  // Kenney 1-Bit Pack, ladrilho (coluna 17, linha 8); recolorido e com contorno. CC0.
  bandeiraKenney: [
    '..#.#..###...#..',
    '.#w#a##aaa###a#.',
    '..##aaaaaaaaaa#.',
    '.#w#aaaaaaaaaa#.',
    '.#w#aaaaaaaaaa#.',
    '.#w#aaaaaaaaaa#.',
    '.#w#aaaaaaaaaa#.',
    '..##aaaaaaaaaa#.',
    '.#w##aa###aaa#..',
    '.#w#.##...###...',
    '.#w#............',
    '.#w#............',
    '.#w#............',
    '.#w#............',
    '.#w#............',
    '..#.............',
  ],
} as const satisfies Record<string, readonly string[]>;

export type NomeSprite = keyof typeof sprites;

/** Cor de cada caractere. Variáveis CSS fazem o sprite acompanhar o tema. */
export const coresSprite: Record<string, string> = {
  '#': 'currentColor',
  a: 'var(--sprite-ambar)',
  w: 'var(--sprite-claro)',
  c: 'var(--sprite-ciano)',
  g: 'var(--sprite-verde)',
};

/**
 * Garante escala inteira (cada pixel do sprite = N px na tela). Escala fracionária
 * deixa pixels de tamanhos diferentes e o ícone parece "quebrado".
 */
export function validarEscala(nome: NomeSprite, tamanho: number): void {
  const linhas = sprites[nome];
  const lado = Math.max(linhas[0]!.length, linhas.length);
  if (tamanho % lado !== 0) {
    throw new Error(`Sprite "${nome}" (grade ${lado}) com tamanho ${tamanho}px: use um múltiplo de ${lado}.`);
  }
}

export interface Retangulo {
  x: number;
  y: number;
  w: number;
  cor: string;
}

/**
 * Converte a grade em retângulos, juntando pixels vizinhos da mesma cor na linha
 * (menos nós no SVG final).
 */
export function spriteParaRetangulos(nome: NomeSprite): {
  largura: number;
  altura: number;
  retangulos: Retangulo[];
} {
  const linhas = sprites[nome];
  const largura = linhas[0]!.length;
  const retangulos: Retangulo[] = [];

  linhas.forEach((linha, y) => {
    if (linha.length !== largura) {
      throw new Error(`Sprite "${nome}": a linha ${y} tem ${linha.length} colunas, esperado ${largura}.`);
    }
    let x = 0;
    while (x < largura) {
      const ch = linha[x]!;
      if (ch === '.') {
        x++;
        continue;
      }
      const cor = coresSprite[ch];
      if (!cor) throw new Error(`Sprite "${nome}": caractere desconhecido "${ch}".`);
      let fim = x + 1;
      while (fim < largura && linha[fim] === ch) fim++;
      retangulos.push({ x, y, w: fim - x, cor });
      x = fim;
    }
  });

  return { largura, altura: linhas.length, retangulos };
}
