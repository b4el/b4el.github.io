// Som de "blip" gerado com Web Audio (sem arquivo de áudio). Desligado por padrão.
const CHAVE = 'som';
export const EVENTO_SOM = 'b4el:som';

let ctx: AudioContext | null = null;

export function somLigado(): boolean {
  try {
    return localStorage.getItem(CHAVE) === 'ligado';
  } catch {
    return false;
  }
}

export function definirSom(ligado: boolean): void {
  try {
    localStorage.setItem(CHAVE, ligado ? 'ligado' : 'desligado');
  } catch {
    // localStorage indisponível (modo privado restrito): só não persiste.
  }
  window.dispatchEvent(new CustomEvent(EVENTO_SOM, { detail: ligado }));
}

/** Toca uma sequência curta de notas em onda quadrada (timbre de console 8-bit). */
export function tocarNotas(frequencias: number[], duracao = 0.07): void {
  if (!somLigado()) return;
  try {
    ctx ??= new AudioContext();
    const inicio = ctx.currentTime;
    frequencias.forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const ganho = ctx!.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      const t = inicio + i * duracao;
      ganho.gain.setValueAtTime(0.06, t);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
      osc.connect(ganho).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + duracao);
    });
  } catch {
    // Sem Web Audio: segue em silêncio.
  }
}

export const tocarBlip = () => tocarNotas([880, 1320], 0.05);
export const tocarFanfarra = () => tocarNotas([523, 659, 784, 1047], 0.09);
