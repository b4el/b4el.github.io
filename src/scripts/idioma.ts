// Descobre a seção visível para o seletor de idioma manter a posição ao trocar de língua.
export const SECOES = ['inicio', 'missoes', 'ficha', 'inventario', 'jornada', 'taverna'] as const;

/** Retorna "#id" da última seção cujo topo já passou de 35% da tela, ou "" se ainda estiver no topo. */
export function secaoAtual(): string {
  if (window.scrollY < 40) return '';
  // No fim da página a última seção pode não alcançar o limite: considera a última.
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) return `#${SECOES.at(-1)}`;
  const limite = window.innerHeight * 0.35;
  let atual = '';
  for (const id of SECOES) {
    const alvo = document.getElementById(id);
    const secao = alvo?.closest('section') ?? alvo;
    if (secao && secao.getBoundingClientRect().top <= limite) atual = `#${id}`;
  }
  return atual;
}
