// Personagens em pixel art desenhados para este site (originais): o avatar do Gabriel (32×48, 6 quadros),
// o taverneiro, o amplificador e o cursor. Fonte única do desenho: scripts/personagem.ts gera os PNGs de public/
// e scripts/og-image.ts usa a cabeça do avatar no favicon e na imagem de prévia.
//
// Técnica: cada parte do corpo é uma camada de pixels; a camada ganha contorno escuro automático por fora
// (vizinhança de 4), por cima do que já havia. Luz de cima à esquerda: sombra (cor mais escura) à direita e embaixo.

/** Cores dos personagens: são deles, não do tema. Única exceção à regra de cores só em tokens (teste em tests/visual.spec.ts). */
export const CORES_PERSONAGEM = {
  avatar: {
    O: '#15131d', // contorno
    S: '#ecb98f', s: '#c98a62', // pele
    L: '#d6ebfa', // lentes
    M: '#8a3a35', // boca
    J: '#4b6ba9', j: '#344f82', // jeans
    W: '#eeece4', w: '#b8b6ad', // tênis
    R: '#d9312b', r: '#9b1c20', Q: '#ff7a63', // guitarra vermelha (luz, sombra, brilho)
    P: '#f3f0e6', // escudo
    C: '#dfe3ec', c: '#8c92a3', // cromados
    N: '#d39a5c', F: '#7b4a2b', // braço da guitarra (madeira) e escala
    B: '#ffd36b', // brilho (óculos e estrelas da conquista)
    T: '#3f4fb5', t: '#2d3a8a', // camiseta azul
    G: '#f3f0e6', // estampa (palheta genérica)
    H: '#24212f', h: '#3b4a85', k: '#5a72c4', // cabelo preto com brilho azulado
  },
  taverneiro: {
    O: '#15131d', S: '#e7a77d', s: '#c07d55', R: '#e0796a', H: '#6b4429', M: '#4a2c1a', E: '#15131d',
    T: '#efe7d2', t: '#c9bfa5', A: '#8a5a33', a: '#6a4224',
  },
  amplificador: {
    O: '#15131d', X: '#2b2a36', x: '#1d1c26', G: '#8c92a3', g: '#dfe3ec', L: '#d9312b',
  },
} as const;

export type Grade = (string | null)[][];

export const AVATAR_LARGURA = 32;
export const AVATAR_ALTURA = 48;

/** Quadros do sprite sheet, na ordem em que ficam lado a lado no PNG. */
export const QUADROS = ['parado', 'respira', 'piscar', 'acordeCima', 'acordeBaixo', 'conquista'] as const;
export type Quadro = (typeof QUADROS)[number];

/** Recorte da cabeça (com contorno) no quadro "parado": logo do topo e favicon. */
export const CABECA = { x: 5, y: 1, lado: 20 } as const;

type Pixel = [number, number, string];

export function desenharAvatar(quadro: Quadro): Grade {
  const W = AVATAR_LARGURA;
  const H = AVATAR_ALTURA;
  const g: Grade = Array.from({ length: H }, () => Array<string | null>(W).fill(null));
  const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const pintar = (x: number, y: number, k: string) => {
    if (dentro(x, y)) g[y]![x] = k;
  };

  function camada(pixels: Pixel[], contorno = true) {
    const ocupados = new Set(pixels.filter(([x, y]) => dentro(x, y)).map(([x, y]) => `${x},${y}`));
    for (const [x, y, k] of pixels) pintar(x, y, k);
    if (!contorno) return;
    for (const chave of ocupados) {
      const [x, y] = chave.split(',').map(Number) as [number, number];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (dentro(nx, ny) && !ocupados.has(`${nx},${ny}`)) g[ny]![nx] = 'O';
      }
    }
  }
  const ret = (x0: number, y0: number, x1: number, y1: number, k: string): Pixel[] => {
    const p: Pixel[] = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p.push([x, y, k]);
    return p;
  };
  const linhas = (mapa: string[], ox: number, oy: number): Pixel[] =>
    mapa.flatMap((l, y) => [...l].flatMap((k, x): Pixel[] => (k === '.' ? [] : [[ox + x, oy + y, k]])));
  const desloca = (p: Pixel[], d: number): Pixel[] => p.map(([x, y, k]) => [x, y + d, k]);

  // Conquista: pulo (corpo inteiro 3 px acima). Respira: tronco e cabeça 1 px abaixo, pernas no lugar (squash).
  const dy = quadro === 'conquista' ? -3 : quadro === 'respira' ? 1 : 0;
  const dyPernas = quadro === 'respira' ? 0 : dy;

  // ---------- Pernas e tênis ----------
  camada(
    linhas(
      [
        '....JJJJ.......JJJJ...',
        '....JJJJ.......JJJJ...',
        '...JJJJj........JJJJ..',
        '...JJJJj........JJJJ..',
        '..JJJJj..........JJJJ.',
        '..JJJJj..........JJJj.',
        '..JJJj...........JJJj.',
        '.JJJJj...........JJJJj',
      ],
      4,
      34 + dyPernas,
    ),
  );
  camada(
    quadro === 'conquista'
      ? linhas(['WWWWWw..........WWWWWw', 'wwwwww..........wwwwww'], 3, 42 + dyPernas)
      : linhas(['.WWWWWw.........WWWWWWw', 'WWWWWWw.........WWWWWWW', 'wwwwwww.........wwwwwww'], 2, 42 + dyPernas),
  );

  // ---------- Tronco (camiseta) ----------
  camada(
    linhas(
      [
        '...TTTTTTTTTT...',
        '.TTTTTTTTTTTTTT.',
        'TTTTTTTTTTTTTTtt',
        'TTTTTTTTTTTTTTtt',
        '.TTTTTTTTTTTTtt.',
        '..TTTTTTTTTTTt..',
        '..TTTTTTTTTTTt..',
        '..TTTTTTTTTTTt..',
        '..TTTTTTTTTTTt..',
        '..TTTTTTTTTTTt..',
        '..TTTTTTTTTTTt..',
        '..TTTTTTTTTTTt..',
        '..JJJJJJJJJJJj..',
        '..JJJJJJJJJJJj..',
      ],
      6,
      20 + dy,
    ),
  );
  // Estampa genérica (uma palheta, sem logo) e gola.
  camada(desloca([[13, 25, 'G'], [14, 25, 'G'], [15, 25, 'G'], [13, 26, 'G'], [14, 26, 'G'], [15, 26, 'G'], [14, 27, 'G']], dy), false);
  camada(desloca([[12, 20, 's'], [13, 20, 's'], [14, 20, 's'], [15, 20, 's']], dy), false);

  // ---------- Cabeça ----------
  camada(
    linhas(
      [
        '..SSSSSSSSSS..',
        '.SSSSSSSSSSSS.',
        '.SSSSSSSSSSSs.',
        'SSSSSSSSSSSSss',
        'SSSSSSSSSSSSss',
        '.SSSSSSSSSSSs.',
        '.SSSSSSSSSSSs.',
        '..SSSSSSSSSs..',
        '...SSSSSSSs...',
        '.....ssss.....',
      ],
      8,
      9 + dy,
    ),
  );
  // Cabelo preto bagunçado, com volume.
  camada(
    linhas(
      [
        '....H..HH...H.....',
        '...HHHHHHH.HHH.H..',
        '..HHHHHHHHHHHHHHH.',
        '.HHHHHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHHHHHH',
        'HHHH.HHH.HHHH.HHHH',
        'HHH...H.....H..HHH',
        'HH..............HH',
        'H................H',
      ],
      6,
      2 + dy,
    ),
  );
  // Brilho azulado no cabelo.
  camada(
    ([[10, 4], [11, 4], [9, 5], [10, 5], [16, 4], [17, 5]] as const).map(([x, y], i): Pixel => [x, y + dy, i % 2 ? 'h' : 'k']),
    false,
  );
  // Óculos: armação grossa, lentes claras, olhos de 2 px (fechados no quadro "piscar").
  const oculos: Pixel[] = [];
  for (const x0 of [9, 15]) {
    for (let x = x0; x <= x0 + 4; x++) oculos.push([x, 11, 'O'], [x, 14, 'O']);
    oculos.push([x0, 12, 'O'], [x0, 13, 'O'], [x0 + 4, 12, 'O'], [x0 + 4, 13, 'O']);
    for (let x = x0 + 1; x <= x0 + 3; x++) for (const y of [12, 13]) oculos.push([x, y, 'L']);
  }
  oculos.push([14, 12, 'O'], [8, 12, 'O'], [20, 12, 'O']);
  if (quadro === 'piscar') oculos.push([11, 13, 'O'], [12, 13, 'O'], [16, 13, 'O'], [17, 13, 'O']);
  else oculos.push([12, 12, 'O'], [12, 13, 'O'], [17, 12, 'O'], [17, 13, 'O']);
  if (quadro === 'conquista') oculos.push([10, 12, 'B'], [16, 12, 'B'], [11, 12, 'W']);
  camada(desloca(oculos, dy), false);
  // Boca: aberta (cantando) nos acordes e na conquista; sorriso no resto.
  const cantando = quadro === 'acordeCima' || quadro === 'acordeBaixo' || quadro === 'conquista';
  camada(
    desloca(
      cantando
        ? [[13, 16, 'M'], [14, 16, 'M'], [13, 17, 'M'], [14, 17, 'M']]
        : [[12, 16, 'O'], [13, 17, 'O'], [14, 17, 'O'], [15, 16, 'O']],
      dy,
    ),
    false,
  );

  // ---------- Guitarra ----------
  // Corpo com cintura e dois "chifres" (elipses no eixo da guitarra), braço comprido, headstock com tarraxas.
  // u = ao longo do braço, v = perpendicular. Na conquista a guitarra sobe (50°).
  const cx = 9;
  const cy = (quadro === 'conquista' ? 29 : 32) + dy;
  const a = ((quadro === 'conquista' ? 50 : 30) * Math.PI) / 180;
  const guitarra: Pixel[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const X = x + 0.5 - cx;
      const Y = y + 0.5 - cy;
      const u = X * Math.cos(a) - Y * Math.sin(a);
      const v = X * Math.sin(a) + Y * Math.cos(a);
      const el = (u0: number, v0: number, ru: number, rv: number) => ((u - u0) / ru) ** 2 + ((v - v0) / rv) ** 2 <= 1;
      let corpo = el(-1.2, 0, 5.3, 5.4) || el(2.6, 0, 3.4, 4.4) || el(5.2, -3.1, 1.9, 1.2) || el(4.6, 3.2, 1.6, 1.2);
      if (el(5.6, 0.1, 2.1, 1.6)) corpo = false; // recorte entre os chifres
      const cabeca = u > 18 && u <= 22.5 && v >= -1.6 && v <= 1.9;
      if (corpo) {
        let k = 'R';
        if (v > 3.2 || u < -5.2) k = 'r';
        if (v < -3.6 && u > -4) k = 'Q';
        if (v > -0.2 && v < 3 && u > -3.6 && u < 3.2) k = 'P'; // escudo
        if (Math.abs(u - 0.2) < 0.55 && Math.abs(v) < 1.7) k = 'C'; // captador 1
        if (Math.abs(u - 2.4) < 0.55 && Math.abs(v) < 1.7) k = 'C'; // captador 2
        if (Math.abs(u + 2.6) < 0.5 && Math.abs(v) < 1.4) k = 'c'; // ponte
        if (el(-3.6, 3.4, 0.6, 0.6) || el(-1.6, 4.1, 0.6, 0.6)) k = 'C'; // knobs
        guitarra.push([x, y, k]);
      } else if (cabeca) guitarra.push([x, y, 'r']);
      else if (
        u > 18.8 &&
        u < 22.2 &&
        ((v > 1.9 && v < 2.9) || (v < -1.6 && v > -2.6)) &&
        (Math.abs(u - 19.6) < 0.5 || Math.abs(u - 21.4) < 0.5)
      )
        guitarra.push([x, y, 'C']); // tarraxas
    }
  }
  // Braço: barra de 2 px ao longo do eixo (escala escura em cima, madeira embaixo), com trastes cromados.
  const vistos = new Set(guitarra.map(([x, y]) => `${x},${y}`));
  for (let u = 3.5; u <= 18.6; u += 0.5) {
    const x = Math.round(cx + u * Math.cos(a) - 0.5);
    const y = Math.round(cy - u * Math.sin(a) - 0.5);
    for (const [px, py, k] of [[x, y, 'F'], [x, y + 1, 'N']] as const) {
      if (vistos.has(`${px},${py}`)) continue;
      vistos.add(`${px},${py}`);
      guitarra.push([px, py, k]);
    }
  }
  for (const u of [8, 11, 14, 16.5]) {
    guitarra.push([Math.round(cx + u * Math.cos(a) - 0.5), Math.round(cy - u * Math.sin(a) - 0.5), 'c']);
  }
  camada(guitarra);

  // ---------- Braços ----------
  // Mão da palhetada: sobe no acorde ↑ e desce no acorde ↓.
  const maoRitmo: Record<Quadro, [number, number]> = {
    parado: [11, 30],
    respira: [11, 30],
    piscar: [11, 30],
    acordeCima: [10, 27],
    acordeBaixo: [12, 33],
    conquista: [11, 27],
  };
  const [mx, my] = maoRitmo[quadro];
  camada([
    ...desloca([...ret(6, 23, 7, 26, 'S'), [7, 27, 'S'], [8, 27, 'S'], [8, 28, 's'], [9, 28, 'S'], [9, 29, 's'], [10, 29, 'S']], dy),
    ...ret(mx, my + dy, mx + 2, my + 1 + dy, 'S'),
  ]);
  // Mão do acorde, no braço da guitarra (na conquista, levantada junto com a guitarra).
  camada(
    desloca(
      quadro === 'conquista'
        ? [...ret(21, 23, 22, 24, 'S'), [23, 22, 'S'], [23, 21, 'S'], [24, 20, 'S'], [24, 19, 'S'], ...ret(24, 17, 26, 18, 'S')]
        : [...ret(21, 23, 22, 25, 'S'), [23, 25, 's'], [23, 26, 'S'], [24, 26, 'S'], [24, 25, 's'], ...ret(25, 24, 26, 26, 'S')],
      dy,
    ),
  );
  // Estrelinhas da conquista.
  if (quadro === 'conquista') {
    camada([[2, 8, 'B'], [1, 9, 'B'], [3, 9, 'B'], [2, 10, 'B'], [28, 4, 'B'], [27, 5, 'B'], [29, 5, 'B'], [28, 6, 'B'], [25, 12, 'B']], false);
  }
  return g;
}

/** Grade de caracteres → grade de cores, com contorno 'O' automático em volta do que não for '.'. */
export function gradeComContorno(linhas: readonly string[], margem = 1): Grade {
  const w = Math.max(...linhas.map((l) => l.length)) + margem * 2;
  const h = linhas.length + margem * 2;
  const base: Grade = Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      const k = linhas[y - margem]?.[x - margem];
      return k && k !== '.' ? k : null;
    }),
  );
  return base.map((l, y) =>
    l.map((k, x) => {
      if (k) return k;
      const vizinho = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([dx, dy]) => base[y + dy]?.[x + dx]);
      return vizinho ? 'O' : null;
    }),
  );
}

/** Taverneiro (busto): careca, bigode, avental. */
export const TAVERNEIRO = [
  '.......SSSSSSSS.......',
  '.....SSSSSSSSSSSS.....',
  '....SSSSSSSSSSSSss....',
  '...HSSSSSSSSSSSSSsH...',
  '...HSSSSSSSSSSSSSsH...',
  '..SHSSESSSSSSSESSsHS..',
  '..SHSSESSSSSSSESSsHS..',
  '...HSSSSSSssSSSSSsH...',
  '...HSRRSSSSSSSSRRsH...',
  '...HSMMMMMMMMMMMMMH...',
  '....MMMMMSSSSMMMMM....',
  '....SSSSSSMMSSSSSs....',
  '.....SSSSSSSSSSSs.....',
  '.......ssssssss.......',
  '....TTTTTTTTTTTTTT....',
  '..TTTTTTTTTTTTTTTTtt..',
  '.TTTTTAAAAAAAAAATTTtt.',
  '.TTTTTAAAAAAAAAATTTtt.',
  'TTTTTTAAAAAAAAAAATTTtt',
  'TTTTTTAAAAAAAAAAaTTTtt',
  'TTTTTTAAAAAAAAAAaTTTtt',
  'TTTTTTAAAAAAAAAAaTTTtt',
] as const;

/** Amplificador de guitarra genérico (sem marca): painel com botões e tela de alto-falante. */
export const AMPLIFICADOR = [
  'XXXXXXXXXXXXXX',
  'XggggggggggggX',
  'XgGgGgGgGgLgLX',
  'XggggggggggggX',
  'XXXXXXXXXXXXXX',
  'XxxxxxxxxxxxxX',
  'XxGxGxGxGxGxxX',
  'XxxGxGxGxGxGxX',
  'XxGxGxGxGxGxxX',
  'XxxGxGxGxGxGxX',
  'XxGxGxGxGxGxxX',
  'XxxxxxxxxxxxxX',
  'XXXXXXXXXXXXXX',
  'x.x........x.x',
] as const;

/**
 * Cursor (opção A, escolhida pelo Gabriel): seta e manopla, arte 16×16 servida a 32 px (2×) e 64 px (4×, telas retina).
 * Cores do tema escuro lidas dos tokens (O = --contorno, W = --texto, w = --texto-suave, A = --ambar):
 * funcionam nos dois temas porque o contorno escuro separa o creme de qualquer fundo.
 * hotspot = pixel da arte onde o clique cai (a ponta).
 */
export const CURSORES = {
  seta: {
    hotspot: [0, 0],
    linhas: [
      'O...............',
      'OO..............',
      'OWO.............',
      'OWWO............',
      'OWWWO...........',
      'OWWWWO..........',
      'OWWWWwO.........',
      'OWWWWWwO........',
      'OWWWWWWwO.......',
      'OWWWWWOOOO......',
      'OWWOWwO.........',
      'OWO.OWwO........',
      'OO..OWwO........',
      'O....OWwO.......',
      '.....OWwO.......',
      '......OO........',
    ],
  },
  mao: {
    hotspot: [4, 0],
    linhas: [
      '....OO..........',
      '...OWWO.........',
      '...OWwO.........',
      '...OWwO.........',
      '...OWwOOO.......',
      '...OWwOWWOOO....',
      '...OWwOWwOWWOO..',
      'OO.OWwOWwOWwOwO.',
      'OWOOWWWWWWWWWwO.',
      'OWWOWWWWWWWWWwO.',
      '.OWWWWWWWWWWWwO.',
      '..OWWWWWWWWWwO..',
      '...OwwwwwwwwwO..',
      '...OOOOOOOOOOO..',
      '...OAAAAAAAAAO..',
      '...OOOOOOOOOOO..',
    ],
  },
} as const;

/** Tokens do tema escuro usados por cada caractere do cursor. */
export const TOKENS_CURSOR = { O: 'contorno', W: 'texto', w: 'texto-suave', A: 'ambar' } as const;
