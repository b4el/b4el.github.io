// Lê os tokens de cor de um tema direto do texto do global.css (blocos "tokens:escuro" e "tokens:claro").
// Assim nenhuma cor do tema é copiada à mão em outro arquivo (OG image, theme-color).
export type Tema = 'escuro' | 'claro';

export function lerTokens(css: string, tema: Tema): Record<string, string> {
  const ini = css.indexOf(`/* tokens:${tema} */`);
  const fim = css.indexOf(`/* fim:tokens:${tema} */`);
  if (ini < 0 || fim < 0) throw new Error(`Bloco "tokens:${tema}" não encontrado no global.css.`);
  const bloco = css.slice(ini, fim);
  return Object.fromEntries([...bloco.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
}
