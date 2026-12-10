// Ponto único de acesso ao conteúdo, por idioma.
import { en } from './en';
import { pt } from './pt';
import type { Conteudo } from './tipos';

export type Idioma = 'pt' | 'en';

/** Idiomas do site, na ordem do seletor. Nomes de idioma ficam sempre na própria língua. */
export const IDIOMAS: readonly { codigo: Idioma; sigla: string; nome: string; lang: string; href: string }[] = [
  { codigo: 'pt', sigla: 'PT', nome: 'Português', lang: 'pt-BR', href: '/' },
  { codigo: 'en', sigla: 'EN', nome: 'English', lang: 'en', href: '/en/' },
];

const porIdioma: Record<Idioma, Conteudo> = { pt, en };

/** Conteúdo do idioma da página (use com Astro.currentLocale). Sem idioma, português. */
export function conteudoPara(idioma: string | undefined): Conteudo {
  return porIdioma[(idioma as Idioma) ?? 'pt'] ?? pt;
}

export function idiomaDe(locale: string | undefined): Idioma {
  return locale === 'en' ? 'en' : 'pt';
}

export type * from './tipos';

/** Marcadores "TODO:" só aparecem em desenvolvimento (npm run dev), nunca no build publicado. */
export const mostrarTodos: boolean = import.meta.env.DEV;
