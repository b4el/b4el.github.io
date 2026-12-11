// Fala do taverneiro: digita letra por letra quando a Taverna entra na tela (uma vez só).
// Estados em data-estado do <p data-npc-fala>: sem atributo (sem JS) = tudo visível; "espera" = letras escondidas;
// "digitando" = animação; "fim" = tudo visível + seta ▼. Clique na caixa ou Enter dentro dela pula a digitação.
// Movimento reduzido: vai direto para "fim".

const MS_POR_LETRA = 30;

export function instalarFalaNpc(): void {
  const caixa = document.querySelector<HTMLElement>('[data-npc]');
  const fala = caixa?.querySelector<HTMLElement>('[data-npc-fala]');
  if (!caixa || !fala) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    fala.dataset.estado = 'fim';
    return;
  }

  const total = fala.querySelectorAll('.letra').length;
  let fimTimer = 0;
  const terminar = () => {
    if (fala.dataset.estado === 'fim') return;
    window.clearTimeout(fimTimer);
    fala.dataset.estado = 'fim';
    observador.disconnect();
  };

  fala.dataset.estado = 'espera';
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting) || fala.dataset.estado !== 'espera') return;
      fala.dataset.estado = 'digitando';
      fimTimer = window.setTimeout(terminar, total * MS_POR_LETRA + 100);
      observador.disconnect();
    },
    { threshold: 0.4 },
  );
  observador.observe(fala);

  caixa.addEventListener('click', terminar);
  caixa.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') terminar();
  });
}
