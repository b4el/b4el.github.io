// Sons gerados com Web Audio (sem arquivo de áudio). O som do site começa desligado.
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

/** Contexto de áudio único. Criado só depois de um gesto do usuário (clique, toque ou tecla). */
function contexto(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    // iOS/Safari podem criar o contexto suspenso: retoma dentro do gesto.
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null; // Sem Web Audio: segue em silêncio.
  }
}

interface Nota {
  freq: number;
  tipo: OscillatorType;
  inicio: number;
  dur: number;
  pico: number;
  /** Profundidade do vibrato (fração da frequência), 0 = sem vibrato. */
  vibrato?: number;
}

/** Uma nota com envelope: ataque de 5 ms (sem estalo) e queda exponencial. */
function nota(c: BaseAudioContext, destino: AudioNode, { freq, tipo, inicio, dur, pico, vibrato = 0 }: Nota): void {
  const osc = c.createOscillator();
  const ganho = c.createGain();
  osc.type = tipo;
  osc.frequency.value = freq;
  if (vibrato) {
    const lfo = c.createOscillator();
    const profundidade = c.createGain();
    lfo.frequency.value = 6;
    profundidade.gain.value = freq * vibrato;
    lfo.connect(profundidade).connect(osc.frequency);
    lfo.start(inicio);
    lfo.stop(inicio + dur);
  }
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(pico, inicio + 0.005);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
  osc.connect(ganho).connect(destino);
  osc.start(inicio);
  osc.stop(inicio + dur + 0.01);
}

/**
 * Som de conquista "Arpejo de cristal" (composição original, ~0,8 s): onda triangular,
 * arpejo maior subindo (dó-mi-sol-dó) e um mi agudo sustentado com vibrato e dois ecos.
 * Volume baixo: pico de ~-21 dBFS.
 */
export function arpejoDeCristal(c: BaseAudioContext, destino: AudioNode, t: number): void {
  const PICO = 0.09; // a triangular soa mais baixa que a quadrada do blip: pico maior, volume percebido parecido
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) =>
    nota(c, destino, { freq, tipo: 'triangle', inicio: t + i * 0.07, dur: 0.12, pico: PICO }),
  );
  const fim = t + 0.28;
  nota(c, destino, { freq: 1318.51, tipo: 'triangle', inicio: fim, dur: 0.5, pico: PICO, vibrato: 0.004 });
  nota(c, destino, { freq: 1318.51, tipo: 'triangle', inicio: fim + 0.14, dur: 0.4, pico: PICO * 0.35, vibrato: 0.004 });
  nota(c, destino, { freq: 1318.51, tipo: 'triangle', inicio: fim + 0.28, dur: 0.4, pico: PICO * 0.15, vibrato: 0.004 });
}

/**
 * Toca o som de conquista. Sem `forcar`, respeita o botão de som do site (desligado = silêncio).
 * Com `forcar` (botão "Ouvir o som da conquista"), toca uma vez sem ligar o som do site.
 */
export function tocarConquista(forcar = false): void {
  if (!forcar && !somLigado()) return;
  const c = contexto();
  if (c) arpejoDeCristal(c, c.destination, c.currentTime + 0.02);
}

/** Blip de interface: duas notas curtas em onda quadrada (timbre de console 8-bit). */
export function tocarBlip(): void {
  if (!somLigado()) return;
  const c = contexto();
  if (!c) return;
  const t = c.currentTime;
  [880, 1320].forEach((freq, i) => nota(c, c.destination, { freq, tipo: 'square', inicio: t + i * 0.05, dur: 0.05, pico: 0.06 }));
}
