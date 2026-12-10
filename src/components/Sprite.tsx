// Versão React do Sprite, para uso dentro das islands interativas.
import { spriteParaRetangulos, validarEscala, type NomeSprite } from '@/icons/sprites';

interface Props {
  nome: NomeSprite;
  tamanho?: number;
  rotulo?: string;
  className?: string;
}

export function Sprite({ nome, tamanho = 24, rotulo, className }: Props) {
  validarEscala(nome, tamanho);
  const { largura, altura, retangulos } = spriteParaRetangulos(nome);
  const escala = tamanho / Math.max(largura, altura);
  return (
    <svg
      className={['sprite', className].filter(Boolean).join(' ')}
      width={largura * escala}
      height={altura * escala}
      viewBox={`0 0 ${largura} ${altura}`}
      shapeRendering="crispEdges"
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      focusable="false"
    >
      {retangulos.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.cor} />
      ))}
    </svg>
  );
}
