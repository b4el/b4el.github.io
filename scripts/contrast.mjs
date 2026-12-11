// Calcula o contraste WCAG dos pares de cor usados no site, nos dois temas.
// Lê os tokens direto de src/styles/global.css (blocos "tokens:escuro" e "tokens:claro").
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

function tokens(nome) {
  const ini = css.indexOf(`/* tokens:${nome} */`);
  const fim = css.indexOf(`/* fim:tokens:${nome} */`);
  const bloco = css.slice(ini, fim);
  return Object.fromEntries([...bloco.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [texto, fundo, mínimo] — 4.5 para texto normal, 3 para elementos gráficos/foco/bordas.
const pares = [
  ['texto', 'fundo', 4.5], ['texto', 'painel', 4.5], ['texto', 'painel-2', 4.5],
  ['texto-suave', 'fundo', 4.5], ['texto-suave', 'painel', 4.5], ['texto-suave', 'painel-2', 4.5],
  ['ambar-texto', 'fundo', 4.5], ['ambar-texto', 'painel', 4.5],
  ['verde', 'painel', 4.5], ['verde', 'fundo', 4.5],
  ['link', 'fundo', 4.5], ['link', 'painel', 4.5],
  ['sobre-ambar', 'ambar', 4.5],
  ['todo-texto', 'todo-fundo', 4.5],
  ['foco', 'fundo', 3], ['foco', 'painel', 3], ['foco', 'painel-2', 3],
  ['ambar-texto', 'painel-2', 4.5],
  // Mapa do hero: nenhum texto fica em cima dele hoje, mas se ficar, continua legível.
  ['texto', 'mapa', 4.5], ['texto-suave', 'mapa', 4.5],
  ['borda', 'fundo', 3], ['borda', 'painel', 3],
  // Raridade do inventário: texto da etiqueta e borda do slot (Lendário usa --ambar-texto).
  ['rar-epico', 'painel', 4.5], ['rar-epico', 'painel-2', 4.5], ['rar-epico', 'fundo', 4.5],
  ['rar-raro', 'painel', 4.5], ['rar-raro', 'painel-2', 4.5], ['rar-raro', 'fundo', 4.5],
];

let falhas = 0;

// O bloco @media (prefers-color-scheme: light) repete o tema claro (caminho sem JS): precisa ser idêntico.
const media = css.slice(css.indexOf('@media (prefers-color-scheme: light)'), css.indexOf('@theme'));
const tokensMedia = Object.fromEntries([...media.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
if (JSON.stringify(tokensMedia) !== JSON.stringify(tokens('claro'))) {
  console.error('O bloco @media (prefers-color-scheme: light) está diferente de "tokens:claro". Sincronize os dois.');
  falhas++;
}
for (const tema of ['escuro', 'claro']) {
  const t = tokens(tema);
  console.log(`\nTema ${tema}`);
  for (const [a, b, min] of pares) {
    const r = contraste(t[a], t[b]);
    const ok = r >= min;
    if (!ok) falhas++;
    console.log(`  ${ok ? 'OK  ' : 'FALHA'} ${a.padEnd(12)} sobre ${b.padEnd(11)} ${r.toFixed(2)}:1 (mín. ${min})`);
  }
}
if (falhas) {
  console.error(`\n${falhas} par(es) abaixo do mínimo WCAG AA.`);
  process.exit(1);
}
console.log('\nTodos os pares atendem WCAG AA.');
