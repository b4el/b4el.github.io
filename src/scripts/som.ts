// Sons gerados com Web Audio (sem arquivo de áudio). O som do site começa desligado.
//
// Celular (rodada 10, testes reais em iPhone + Safari):
// - o contexto é criado e retomado (resume) de forma SÍNCRONA dentro do handler do gesto (click/keydown); nada de
//   await, setTimeout ou esperar a hidratação: instalarDestrave() registra os ouvintes logo no carregamento;
// - "click" (e não pointerdown/touchstart, que o Chrome Android não conta como gesto de ativação);
// - antes de cada som, resume() se o estado não for "running" (o iOS deixa "suspended" ou "interrupted" depois de
//   trocar de app, bloquear a tela ou receber ligação);
// - iOS ≤ 14.4 só tem webkitAudioContext; sem nenhum dos dois, o botão de som fica desativado com um aviso;
// - navigator.audioSession.type = 'playback' (Safari 16.4+) faz o som tocar com a chave de silencioso ligada.
//   Só quando a pessoa ligou o som do site ou apertou "Ouvir": essa categoria pausa a música de outros apps.
// Tudo que acontece fica em `diagnostico`, mostrado pelo painel ?debug-som=1 (src/scripts/debug-som.ts).
const CHAVE = 'som';
export const EVENTO_SOM = 'b4el:som';
/** Disparado a cada mudança no diagnóstico (o painel ?debug-som=1 escuta). */
export const EVENTO_DIAGNOSTICO = 'b4el:som-diagnostico';

export type ApiAudio = 'AudioContext' | 'webkitAudioContext';

/** O que o painel de diagnóstico mostra. */
export const diagnostico: {
  api: ApiAudio | null;
  erroCriar: string | null;
  erroResume: string | null;
  ultimoEvento: string | null;
} = { api: null, erroCriar: null, erroResume: null, ultimoEvento: null };

let ctx: AudioContext | null = null;

type JanelaComWebkit = Window & { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
/** Sessão de áudio do Safari 16.4+ (ainda fora dos tipos do TypeScript). */
type SessaoAudio = { type: string };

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

function notificar(): void {
  window.dispatchEvent(new CustomEvent(EVENTO_DIAGNOSTICO));
}

const mensagem = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

/** O construtor disponível: AudioContext ou, no Safari antigo, webkitAudioContext. */
function construtor(): { Construtor: typeof AudioContext; api: ApiAudio } | null {
  const w = window as JanelaComWebkit;
  if (typeof w.AudioContext === 'function') return { Construtor: w.AudioContext, api: 'AudioContext' };
  if (typeof w.webkitAudioContext === 'function') return { Construtor: w.webkitAudioContext, api: 'webkitAudioContext' };
  return null;
}

/** Há Web Audio neste navegador? Sem ele, o botão de som fica desativado. */
export function webAudioDisponivel(): boolean {
  return construtor() !== null;
}

export function sessaoAudio(): SessaoAudio | null {
  return (navigator as Navigator & { audioSession?: SessaoAudio }).audioSession ?? null;
}

/** Estado do contexto para o painel: running / suspended / interrupted / closed, "erro" ou null (ainda não criado). */
export function estadoContexto(): string | null {
  if (ctx) return ctx.state;
  return diagnostico.erroCriar ? 'erro' : null;
}

/**
 * Cria (uma vez) e retoma o contexto de áudio. SÍNCRONO: tem de rodar dentro do handler do gesto.
 * `paraTocar`: a pessoa ligou o som ou pediu para ouvir; só então pede a sessão "playback" (ignora a chave de
 * silencioso do iOS). A sessão é definida antes de criar/retomar o contexto, como o Safari espera.
 */
export function destravar(paraTocar: boolean): AudioContext | null {
  if (paraTocar) {
    const sessao = sessaoAudio();
    if (sessao && sessao.type !== 'playback') {
      try {
        sessao.type = 'playback';
      } catch {
        // Navegador recusou a categoria: segue com a padrão (respeita a chave de silencioso).
      }
    }
  }
  const evento = (window as Window & { event?: Event }).event?.type ?? null;
  if (!ctx) {
    const k = construtor();
    if (!k) {
      diagnostico.erroCriar = 'Web Audio indisponível (sem AudioContext e sem webkitAudioContext)';
      notificar();
      return null;
    }
    try {
      ctx = new k.Construtor();
      diagnostico.api = k.api;
      diagnostico.erroCriar = null;
      ctx.addEventListener?.('statechange', notificar);
    } catch (e) {
      diagnostico.erroCriar = mensagem(e);
      notificar();
      return null;
    }
    if (evento) diagnostico.ultimoEvento = evento;
  }
  // "suspended" (criado fora de gesto, aba em segundo plano) ou "interrupted" (iOS: ligação, tela bloqueada).
  if (ctx.state !== 'running' && typeof ctx.resume === 'function') {
    if (evento) diagnostico.ultimoEvento = evento;
    try {
      const promessa = ctx.resume() as Promise<void> | undefined; // webkitAudioContext antigo pode não devolver promessa
      promessa?.then?.(
        () => {
          diagnostico.erroResume = null;
          notificar();
        },
        (e: unknown) => {
          diagnostico.erroResume = mensagem(e);
          notificar();
        },
      );
    } catch (e) {
      diagnostico.erroResume = mensagem(e);
    }
  }
  notificar();
  return ctx;
}

/**
 * Destrava o áudio no primeiro gesto, sem esperar as islands hidratarem. Só com o som do site ligado (com ele
 * desligado, o próprio clique no botão de som ou em "Ouvir" cria o contexto). Captura: roda antes dos outros ouvintes.
 */
export function instalarDestrave(): void {
  const aoGesto = () => {
    if (somLigado() && ctx?.state !== 'running') destravar(true);
  };
  document.addEventListener('click', aoGesto, { capture: true, passive: true });
  document.addEventListener('keydown', aoGesto, { capture: true, passive: true });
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
  const c = destravar(true);
  if (c) arpejoDeCristal(c, c.destination, c.currentTime + 0.02);
}

/**
 * Blip de interface: duas notas curtas em onda quadrada (timbre de console 8-bit).
 * Com `forcar` (botão "Tocar teste" do painel ?debug-som=1), toca mesmo com o som do site desligado.
 */
export function tocarBlip(forcar = false): void {
  if (!forcar && !somLigado()) return;
  const c = destravar(true);
  if (!c) return;
  const t = c.currentTime;
  [880, 1320].forEach((freq, i) => nota(c, c.destination, { freq, tipo: 'square', inicio: t + i * 0.05, dur: 0.05, pico: 0.06 }));
}
