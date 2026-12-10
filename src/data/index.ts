// Ponto único de acesso ao conteúdo. Quando existir en.ts, a escolha do idioma entra aqui.
import { pt } from './pt';
import type { Conteudo } from './tipos';

export const conteudo: Conteudo = pt;
export type * from './tipos';
