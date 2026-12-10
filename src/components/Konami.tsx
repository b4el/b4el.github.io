import { useEffect, useRef } from 'react';
import { Sprite } from './Sprite';
import { desbloquearConquista } from '@/scripts/conquistas';
import { tocarFanfarra } from '@/scripts/som';

const SEQUENCIA = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

interface Props {
  titulo: string;
  texto: string;
  rotuloFechar: string;
}

/** Easter egg: ↑↑↓↓←→←→BA abre uma caixa de diálogo com a conquista secreta. */
export default function Konami({ titulo, texto, rotuloFechar }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focoAnterior = useRef<HTMLElement | null>(null);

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
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, []);

  function abrir() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    focoAnterior.current = document.activeElement as HTMLElement | null;
    desbloquearConquista();
    tocarFanfarra();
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
      <form method="dialog" className="mt-6 flex justify-end">
        <button className="botao botao-primario" autoFocus>
          {rotuloFechar}
        </button>
      </form>
    </dialog>
  );
}
