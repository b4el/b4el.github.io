// Painel de diagnóstico de som: só existe com ?debug-som=1 na URL (carregado com import() dinâmico em
// Pagina.astro; sem o parâmetro, nada disso é baixado). Serve para testar no aparelho real: mostra o estado do
// áudio, a API usada, a sessão de áudio do iOS, o último gesto que destravou, os erros e o userAgent.
import { textosDebugSom } from '@/data/debug-som';
import { EVENTO_DIAGNOSTICO, EVENTO_SOM, diagnostico, estadoContexto, sessaoAudio, somLigado, tocarBlip } from './som';

export function montarPainelSom(): void {
  if (document.getElementById('debug-som')) return;
  const t = textosDebugSom[document.documentElement.lang.startsWith('en') ? 'en' : 'pt'];

  const painel = document.createElement('aside');
  painel.id = 'debug-som';
  painel.setAttribute('aria-label', t.titulo);
  // Só tokens do tema (nenhuma cor solta): discreto, no canto de baixo à esquerda, acima do conteúdo.
  painel.style.cssText = [
    'position:fixed',
    'left:0.5rem',
    'bottom:0.5rem',
    'z-index:60',
    'max-width:min(22rem,calc(100vw - 1rem))',
    'padding:0.5rem 0.625rem',
    'font:0.75rem/1.35 ui-monospace,monospace',
    'color:var(--texto)',
    'background:var(--painel)',
    'border:2px solid var(--borda)',
    'overflow-wrap:anywhere',
  ].join(';');

  const titulo = document.createElement('strong');
  titulo.textContent = t.titulo;
  const lista = document.createElement('dl');
  lista.style.cssText = 'margin:0.25rem 0 0.5rem;display:grid;grid-template-columns:auto 1fr;gap:0.125rem 0.5rem';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao';
  botao.style.cssText = 'font-size:0.75rem;padding:0.25rem 0.5rem;min-height:2.75rem';
  botao.textContent = t.tocarTeste;
  // Síncrono dentro do click: o próprio toque destrava o áudio. Toca mesmo com o som do site desligado.
  botao.addEventListener('click', () => tocarBlip(true));

  painel.append(titulo, lista, botao);
  document.body.append(painel);

  const atualizar = () => {
    const sessao = sessaoAudio();
    const linhas: [string, string][] = [
      [t.estado, estadoContexto() ?? t.naoCriado],
      [t.api, diagnostico.api ?? t.nenhuma],
      [t.sessao, sessao ? sessao.type : t.sessaoAusente],
      [t.ultimoEvento, diagnostico.ultimoEvento ?? '—'],
      [t.erroCriar, diagnostico.erroCriar ?? '—'],
      [t.erroResume, diagnostico.erroResume ?? '—'],
      [t.somDoSite, somLigado() ? t.ligado : t.desligado],
      [t.navegador, navigator.userAgent],
    ];
    lista.replaceChildren(
      ...linhas.flatMap(([rotulo, valor]) => {
        const dt = document.createElement('dt');
        dt.textContent = rotulo;
        dt.style.color = 'var(--texto-suave)';
        const dd = document.createElement('dd');
        dd.textContent = valor;
        dd.style.margin = '0';
        return [dt, dd];
      }),
    );
  };
  atualizar();
  window.addEventListener(EVENTO_DIAGNOSTICO, atualizar);
  window.addEventListener(EVENTO_SOM, atualizar);
  // O estado do contexto também muda sozinho (tela bloqueada, troca de app): confere de tempos em tempos.
  setInterval(atualizar, 1000);
  document.addEventListener('visibilitychange', atualizar);
}
