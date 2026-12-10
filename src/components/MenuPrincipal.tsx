import { useEffect, useRef, useState } from 'react';
import { Sprite } from './Sprite';

export interface ItemMenu {
  href: string;
  rotulo: string;
}

interface Props {
  itens: ItemMenu[];
  rotuloNav: string;
  rotuloAbrir: string;
  rotuloFechar: string;
}

/**
 * Menu do topo. No desktop é uma lista simples de âncoras (nem precisa hidratar);
 * no celular vira um painel que abre e fecha pelo botão.
 */
export default function MenuPrincipal({ itens, rotuloNav, rotuloAbrir, rotuloFechar }: Props) {
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aberto]);

  return (
    <nav aria-label={rotuloNav} className="menu" data-aberto={aberto ? 'true' : 'false'}>
      <button
        ref={botaoRef}
        type="button"
        className="botao botao-icone menu-botao"
        aria-expanded={aberto}
        aria-controls="menu-lista"
        aria-label={aberto ? rotuloFechar : rotuloAbrir}
        onClick={() => setAberto((v) => !v)}
      >
        <Sprite nome={aberto ? 'fechar' : 'menu'} tamanho={24} />
      </button>
      <ul id="menu-lista" className="menu-lista">
        {itens.map((item) => (
          <li key={item.href}>
            <a className="menu-link com-cursor" href={item.href} onClick={() => setAberto(false)}>
              {item.rotulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
