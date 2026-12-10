// Versão React do Sprite, para uso dentro das islands interativas.
import { desenharIcone, type NomeIcone } from '@/icons/icones';

interface Props {
  nome: NomeIcone;
  tamanho?: number;
  rotulo?: string;
  className?: string;
}

export function Sprite({ nome, tamanho = 24, rotulo, className }: Props) {
  const d = desenharIcone(nome, tamanho);
  return (
    <svg
      className={['sprite', d.interface && 'sprite-ui', className].filter(Boolean).join(' ')}
      width={d.largura}
      height={d.altura}
      viewBox={d.viewBox}
      shapeRendering="crispEdges"
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      focusable="false"
    >
      {d.caminho ? (
        <path d={d.caminho} fill="currentColor" />
      ) : (
        d.retangulos.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.cor} />)
      )}
    </svg>
  );
}
