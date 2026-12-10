import { useEffect, useState } from 'react';
import { Sprite } from './Sprite';
import { definirSom, somLigado, tocarBlip, webAudioDisponivel } from '@/scripts/som';

interface Props {
  /** Rótulo fixo do botão; o estado vai em aria-pressed. */
  rotulo: string;
  /** Aviso quando o navegador não tem Web Audio: o botão fica desativado. */
  rotuloIndisponivel: string;
}

export default function AlternarSom({ rotulo, rotuloIndisponivel }: Props) {
  const [ligado, setLigado] = useState(false);
  const [disponivel, setDisponivel] = useState(true);
  const [avisar, setAvisar] = useState(false);

  useEffect(() => {
    setLigado(somLigado());
    setDisponivel(webAudioDisponivel());
    // Um único ouvinte para todos os elementos que fazem "blip" ao clicar ("click": conta como gesto em todo
    // navegador, inclusive no Chrome Android, que não aceita pointerdown/touchstart para liberar o áudio).
    const aoClicar = (e: MouseEvent) => {
      const alvo = (e.target as Element | null)?.closest('[data-blip], .botao, .com-cursor');
      if (alvo) tocarBlip();
    };
    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, []);

  function alternar() {
    if (!disponivel) {
      // Desativado (aria-disabled, continua focável): o toque só mostra o aviso.
      setAvisar(true);
      return;
    }
    const novo = !ligado;
    // Liga o som ANTES do blip (o ouvinte do document roda depois deste, no mesmo clique, e destrava o áudio).
    definirSom(novo);
    setLigado(novo);
  }

  return (
    <span className="alternar-som">
      <button
        type="button"
        className="botao botao-icone"
        onClick={alternar}
        onBlur={() => setAvisar(false)}
        aria-pressed={disponivel ? ligado : undefined}
        aria-disabled={disponivel ? undefined : true}
        aria-label={disponivel ? rotulo : `${rotulo}: ${rotuloIndisponivel}`}
        title={disponivel ? rotulo : rotuloIndisponivel}
      >
        <Sprite nome={ligado && disponivel ? 'somLigado' : 'somDesligado'} tamanho={24} />
      </button>
      <span className="alternar-som-aviso" role="status">
        {avisar ? rotuloIndisponivel : ''}
      </span>
    </span>
  );
}
