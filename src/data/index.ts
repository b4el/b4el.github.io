// Ponto único de acesso ao conteúdo. Quando existir en.ts, a escolha do idioma entra aqui.
import { pt } from './pt';
import type { Conteudo } from './tipos';

export const conteudo: Conteudo = pt;
export type * from './tipos';

/** Marcadores "TODO:" só aparecem em desenvolvimento (npm run dev), nunca no build publicado. */
export const mostrarTodos: boolean = import.meta.env.DEV;
