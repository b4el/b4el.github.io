import { useEffect, useState } from 'react';
import { Sprite } from './Sprite';
import { conquistaDesbloqueada, EVENTO_CONQUISTA } from '@/scripts/conquistas';

interface Props {
  titulo: string;
  descricao: string;
  rotuloBloqueada: string;
  dicaBloqueada: string;
}

/** Slot da conquista secreta: "???" até alguém digitar o código Konami. */
export default function ConquistaSecreta({ titulo, descricao, rotuloBloqueada, dicaBloqueada }: Props) {
  const [aberta, setAberta] = useState(false);

  useEffect(() => {
    setAberta(conquistaDesbloqueada());
    const aoDesbloquear = () => setAberta(true);
    window.addEventListener(EVENTO_CONQUISTA, aoDesbloquear);
    return () => window.removeEventListener(EVENTO_CONQUISTA, aoDesbloquear);
  }, []);

  return (
    <div className="conquista" data-bloqueada={aberta ? 'false' : 'true'} aria-live="polite">
      <Sprite nome={aberta ? 'trofeu' : 'cadeado'} tamanho={36} className="conquista-icone" />
      <div>
        <h4 className="conquista-titulo">{aberta ? titulo : rotuloBloqueada}</h4>
        <p className="conquista-descricao">{aberta ? descricao : dicaBloqueada}</p>
      </div>
    </div>
  );
}
