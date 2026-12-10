import { useEffect, useState } from 'react';
import { Sprite } from './Sprite';
import { definirSom, somLigado, tocarBlip } from '@/scripts/som';

interface Props {
  /** Rótulo fixo do botão; o estado vai em aria-pressed. */
  rotulo: string;
}

export default function AlternarSom({ rotulo }: Props) {
  const [ligado, setLigado] = useState(false);

  useEffect(() => {
    setLigado(somLigado());
    // Um único ouvinte para todos os elementos que fazem "blip" ao clicar.
    const aoClicar = (e: MouseEvent) => {
      const alvo = (e.target as Element | null)?.closest('[data-blip], .botao, .com-cursor');
      if (alvo) tocarBlip();
    };
    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, []);

  function alternar() {
    const novo = !ligado;
    definirSom(novo);
    setLigado(novo);
  }

  return (
    <button
      type="button"
      className="botao botao-icone"
      onClick={alternar}
      aria-pressed={ligado}
      aria-label={rotulo}
      title={rotulo}
    >
      <Sprite nome={ligado ? 'somLigado' : 'somDesligado'} tamanho={24} />
    </button>
  );
}
