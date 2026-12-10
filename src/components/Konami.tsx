import { useEffect, useRef, useState } from 'react';
import { Sprite } from './Sprite';
import { desbloquearConquista } from '@/scripts/conquistas';
import { somLigado, tocarConquista, webAudioDisponivel } from '@/scripts/som';

const SEQUENCIA = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

/** Segredo por toque/clique: 5 ativações no personagem do hero ([data-segredo]) dentro desta janela. */
export const TOQUES_SEGREDO = 5;
export const JANELA_SEGREDO_MS = 3000;

interface Props {
  titulo: string;
  texto: string;
  rotuloFechar: string;
  rotuloOuvir: string;
}

/**
 * Conquista secreta. Duas formas de desbloquear, com o mesmo resultado (caixa, medalha e som):
 * - teclado: ↑↑↓↓←→←→BA, em qualquer aparelho;
 * - toque ou clique: 5 vezes no personagem do hero em até 3 s.
 * O personagem continua sendo só uma imagem para leitores de tela (sem role de botão): quem usa teclado tem o Konami.
 */
export default function Konami({ titulo, texto, rotuloFechar, rotuloOuvir }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focoAnterior = useRef<HTMLElement | null>(null);
  const [mostrarOuvir, setMostrarOuvir] = useState(false);

  useEffect(() => {
    let posicao = 0;
    const aoTeclar = (e: KeyboardEvent) => {
      const tecla = e.key.toLowerCase();
      if (tecla === SEQUENCIA[posicao]) {
        posicao++;
        if (posicao === SEQUENCIA.length) {
          posicao = 0;
          abrir();
        }
      } else {
        posicao = tecla === SEQUENCIA[0] ? 1 : 0;
      }
    };

    // "click" cobre mouse, toque e a ativação pelo leitor de tela (VoiceOver/TalkBack).
    let toques: number[] = [];
    const aoClicar = (e: MouseEvent) => {
      const alvo = (e.target as Element | null)?.closest<HTMLElement>('[data-segredo]');
      if (!alvo) return;
      pular(alvo);
      const agora = performance.now();
      toques = [...toques.filter((t) => agora - t < JANELA_SEGREDO_MS), agora];
      if (toques.length >= TOQUES_SEGREDO) {
        toques = [];
        abrir();
      }
    };

    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('click', aoClicar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('click', aoClicar);
    };
  }, []);

  /** Pulinho de 4 px a cada toque (a animação some com prefers-reduced-motion, pela regra global). */
  function pular(el: HTMLElement) {
    el.classList.remove('pulando');
    void el.offsetWidth; // reinicia a animação mesmo em toques seguidos
    el.classList.add('pulando');
  }

  function abrir() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    focoAnterior.current = document.activeElement as HTMLElement | null;
    desbloquearConquista();
    // Som ligado: toca já, de forma síncrona dentro do handler (o 5º toque / a última tecla é o gesto que libera o
    // áudio). Desligado: oferece o botão "Ouvir", que só aparece se o navegador tiver Web Audio.
    const ligado = somLigado();
    setMostrarOuvir(!ligado && webAudioDisponivel());
    if (ligado) tocarConquista();
    dialog.showModal();
  }

  function aoFechar() {
    focoAnterior.current?.focus?.();
  }

  return (
    <dialog ref={dialogRef} className="konami caixa" aria-labelledby="konami-titulo" onClose={aoFechar}>
      <div className="flex items-start gap-4">
        <Sprite nome="trofeu" tamanho={48} className="konami-trofeu" />
        <div>
          <h2 id="konami-titulo" className="text-2xl">
            {titulo}
          </h2>
          <p className="mt-3">{texto}</p>
        </div>
      </div>
      <div className="konami-acoes mt-6">
        {mostrarOuvir && (
          <button type="button" className="botao konami-ouvir" onClick={() => tocarConquista(true)}>
            <Sprite nome="somLigado" tamanho={24} />
            {rotuloOuvir}
          </button>
        )}
        <form method="dialog">
          <button className="botao botao-primario" autoFocus>
            {rotuloFechar}
          </button>
        </form>
      </div>
    </dialog>
  );
}
