// Gera os PNGs dos personagens a partir de src/icons/personagem.ts. Rodar com: npm run personagem
// - public/avatar.png: sprite sheet com os 6 quadros lado a lado (32×48 cada, 1×; o CSS amplia em escala inteira);
// - public/taverneiro.png e public/amplificador.png (1×);
// - public/cursor/{seta,mao}.png (32 px) e {seta,mao}-2x.png (64 px, telas retina).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import {
  AMPLIFICADOR,
  AVATAR_ALTURA,
  AVATAR_LARGURA,
  CORES_PERSONAGEM,
  CURSORES,
  desenharAvatar,
  gradeComContorno,
  QUADROS,
  TAVERNEIRO,
  TOKENS_CURSOR,
  type Grade,
} from '../src/icons/personagem.ts';
import { lerTokens } from '../src/styles/tokens.ts';
import { gradeParaPng } from './png.ts';

// Sprite sheet: os quadros lado a lado, na ordem de QUADROS.
const folha: Grade = Array.from({ length: AVATAR_ALTURA }, () => Array<string | null>(AVATAR_LARGURA * QUADROS.length).fill(null));
QUADROS.forEach((q, i) => {
  desenharAvatar(q).forEach((linha, y) => linha.forEach((k, x) => (folha[y]![i * AVATAR_LARGURA + x] = k)));
});
writeFileSync('public/avatar.png', gradeParaPng(folha, CORES_PERSONAGEM.avatar));

writeFileSync('public/taverneiro.png', gradeParaPng(gradeComContorno(TAVERNEIRO), CORES_PERSONAGEM.taverneiro));
writeFileSync('public/amplificador.png', gradeParaPng(gradeComContorno(AMPLIFICADOR, 1), CORES_PERSONAGEM.amplificador));

// Cursores: cores dos tokens do tema escuro (nada copiado à mão).
const t = lerTokens(readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8'), 'escuro');
const coresCursor = Object.fromEntries(Object.entries(TOKENS_CURSOR).map(([k, token]) => [k, t[token]!]));
mkdirSync('public/cursor', { recursive: true });
for (const [nome, { linhas }] of Object.entries(CURSORES)) {
  const grade: Grade = linhas.map((l) => [...l].map((k) => (k === '.' ? null : k)));
  writeFileSync(`public/cursor/${nome}.png`, gradeParaPng(grade, coresCursor, 2));
  writeFileSync(`public/cursor/${nome}-2x.png`, gradeParaPng(grade, coresCursor, 4));
}
console.log('Gerados: avatar.png, taverneiro.png, amplificador.png, cursor/seta(-2x).png, cursor/mao(-2x).png');
