import { useEffect, useState } from 'react';
import { Sprite } from './Sprite';

type Tema = 'escuro' | 'claro';

interface Props {
  rotuloParaClaro: string;
  rotuloParaEscuro: string;
}

export default function AlternarTema({ rotuloParaClaro, rotuloParaEscuro }: Props) {
  const [tema, setTema] = useState<Tema>('escuro');

  useEffect(() => {
    setTema(document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro');
  }, []);

  function alternar() {
    const novo: Tema = tema === 'escuro' ? 'claro' : 'escuro';
    document.documentElement.dataset.tema = novo;
    try {
      localStorage.setItem('tema', novo);
    } catch {
      // sem persistência
    }
    setTema(novo);
  }

  const rotulo = tema === 'escuro' ? rotuloParaClaro : rotuloParaEscuro;
  return (
    <button type="button" className="botao botao-icone" onClick={alternar} aria-label={rotulo} title={rotulo} data-blip>
      <Sprite nome={tema === 'escuro' ? 'sol' : 'lua'} tamanho={24} />
    </button>
  );
}
