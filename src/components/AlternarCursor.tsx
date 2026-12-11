import { useEffect, useState } from 'react';
import { Sprite } from './Sprite';

interface Props {
  /** "Usar o cursor do sistema": com aria-pressed, o estado fica claro para leitor de tela. */
  rotulo: string;
}

/**
 * Troca o cursor 8-bit pelo do sistema (quem usa cursor grande ou de alto contraste do sistema perde o tamanho
 * com cursor próprio). Lembrado no navegador; o script do <head> aplica data-cursor antes da pintura.
 * Só aparece com mouse (pointer: fine), e some com prefers-contrast: more, que já usa o cursor do sistema.
 */
export default function AlternarCursor({ rotulo }: Props) {
  const [sistema, setSistema] = useState(false);

  useEffect(() => {
    setSistema(document.documentElement.dataset.cursor === 'sistema');
  }, []);

  function alternar() {
    const novo = !sistema;
    if (novo) document.documentElement.dataset.cursor = 'sistema';
    else delete document.documentElement.dataset.cursor;
    try {
      if (novo) localStorage.setItem('cursor', 'sistema');
      else localStorage.removeItem('cursor');
    } catch {
      // sem persistência
    }
    setSistema(novo);
  }

  return (
    <button
      type="button"
      className="botao botao-icone alternar-cursor"
      onClick={alternar}
      aria-pressed={sistema}
      aria-label={rotulo}
      title={rotulo}
      data-blip
    >
      <Sprite nome="cursorSeta" tamanho={24} />
    </button>
  );
}
