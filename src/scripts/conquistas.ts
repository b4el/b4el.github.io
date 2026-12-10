// Estado da conquista secreta (Konami), compartilhado entre islands via evento.
const CHAVE = 'conquista-secreta';
export const EVENTO_CONQUISTA = 'b4el:conquista';

export function conquistaDesbloqueada(): boolean {
  try {
    return localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
}

export function desbloquearConquista(): void {
  try {
    localStorage.setItem(CHAVE, '1');
  } catch {
    // sem persistência: vale só nesta visita
  }
  window.dispatchEvent(new CustomEvent(EVENTO_CONQUISTA));
}
