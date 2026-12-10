# CLAUDE.md — diário do projeto b4el.github.io

Portfólio estático do Gabriel (b4el). Tema 8-bit/RPG na estética e nos nomes, padrão moderno na usabilidade.
Briefing original: `prompt-portfolio.txt` (local, fora do git). Fonte dos fatos: `conteudo.md`.

## Regras do projeto
- **Nada inventado.** Todo fato vem do `conteudo.md`. Faltou informação → item em `todos` no `src/data/pt.ts` + avisar.
  O `TODO:` aparece só no `npm run dev`; no build de produção o bloco pendente inteiro some (teste `producao.spec.ts`).
- Plano antes de código. Quando o Gabriel disser "só o plano", não implementar.
- Commits no nome do Gabriel (`git config` local: gleandro764@gmail.com), **sem coautoria**.
- README em inglês; código, comentários e este diário em português.
- Depois do primeiro commit, nada direto na `main`: branch `feature/...` + PR.
- **O Gabriel faz o `git push` e cria o repositório.** O Claude só prepara os commits e entrega os comandos.
- Nenhum segredo, token ou dado de cliente. O `curriculo.pdf` da raiz tem telefone → nunca publicar; o site usa
  `public/curriculo.pdf` (cópia do `curriculo-site.pdf`, sem telefone — há teste que garante).
- Nada de personagens, sprites, logos, fontes ou músicas de jogos reais.

## Decisões (rodada 1 — 2026-12-10)
| # | Decisão |
|---|---|
| D1 | Astro + React só nas partes interativas + TypeScript + Tailwind v4 |
| D2 | Fontes: Pixelify Sans (títulos/rótulos/botões) + Inter (texto corrido), self-hosted via @fontsource |
| D3 | Botão de currículo serve `public/curriculo.pdf` = `curriculo-site.pdf` |
| D4 | Extras: Konami (conquista secreta), conquistas na Ficha, som de blip desligado por padrão (Web Audio) |
| D5 | Inglês depois; conteúdo tipado em `src/data/pt.ts` pronto para um `en.ts` |
| D6 | Jogo da forca como missão secundária compacta |
| D7 | "Fora do código" em uma linha na Ficha |
| D8 | Acento âmbar |
| — | Ordem das seções: Press Start → Missões → Ficha → Inventário → Jornada → Taverna |

Decisões de implementação:
- Ícones são grades de caracteres em `src/icons/sprites.ts` → SVG com `shape-rendering="crispEdges"`.
  `Sprite.astro` (estático) e `Sprite.tsx` (islands). '#' usa `currentColor`; cores do tema via variáveis CSS.
- Tema: script inline no `<head>` aplica `data-tema` antes da pintura (salvo > sistema > escuro).
  Sem JS, `@media (prefers-color-scheme)` cobre — o bloco precisa ficar igual a `tokens:claro`
  (`npm run contrast` falha se divergirem).
- Barra de XP = progresso de leitura (CSS `animation-timeline: scroll()`), não "nível de skill".
- Texto digitando no hero: letras em `<span>` com `animation-delay`; texto completo em `.sr-only` para leitores de tela.
- Menu do celular: island com `client:media` (no desktop nem hidrata). Sem JS, a lista aparece aberta.
- Conquista secreta: `localStorage` + evento `b4el:conquista` entre as islands Konami e ConquistaSecreta.
- Atributo extra "Base: São José, SC, Brasil" na Ficha (vem da Identidade do conteudo.md).

## Verificação (rodada 1)
- `npm run build`: 0 erros, 0 warnings (`astro check`); `tsc --noEmit` limpo.
- Playwright: 27 testes passando (layout/cortes, teclado, axe, SEO, prints).
- Lighthouse local: mobile 99/100/100/100, desktop 100/100/100/100.
- `npm audit`: 4 moderadas em `svgo`/`css-what`, dependência de build do Astro (não vai pro site). Reavaliar quando o Astro atualizar.

## TODOs de conteúdo (visíveis só no `npm run dev`)
- Omnichat: número de usuários e de PRs.
- Omnichat: prints (só com OK da Cashmiles, sem dados de cliente).
- Wanted Eggs: link da demo quando sair do teste fechado.
- Assistente pessoal com IA: link do repositório.
- Avatar 8-bit definitivo (hoje é placeholder original).

## Rodada 2 — 2026-12-10
- TODOs só em desenvolvimento (`mostrarTodos = import.meta.env.DEV`); teste falha se "TODO" chegar ao `dist/`.
- `public/curriculo.pdf` atualizado (corrigido "C-pack" no texto copiável).
- Ícones "quebrados": causa era escala fracionária (grade 12 desenhada a 16/20/32 px). Agora `validarEscala` quebra o
  build se o tamanho não for múltiplo da grade; ícones pequenos (pino, check, ampulheta, estrela) ganharam versões 8×8 para 16 px.
- Pino de localização redesenhado (furo vazado, âmbar). Hero voltou à proporção 7:4 (em 3:2 o nome quebrava em 3 linhas a 1440).
- Verificação: build 0 erros/0 warnings; Playwright 29/29; Lighthouse mobile 99/100/100/100, desktop 100/100/100/100.

## Rodada 3 — 2026-12-10 (legibilidade da fonte pixel)
- Ligaduras desligadas no `body` (`font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0`),
  herdado por tudo: "fiz" aparecia como "Az". Também na OG image.
- O "C" maiúsculo da Pixelify parece "0" em qualquer peso (testado 400–700). Siglas "C++" e "CS" em títulos pixel
  passam por `TextoPixel.astro` e saem em Inter. Ao criar título novo vindo de `src/data`, usar `<TextoPixel>`.
- `tests/tipografia.spec.ts`: sem ligaduras em todo elemento pixel, "fi" com largura de f+i, nenhuma sigla C++/CS em pixel.
  Os 3 testes falham sem a correção (conferido).
- Ainda ambíguos na Pixelify, mas legíveis pelo contexto (decisão pendente do Gabriel): "O" de "O que eu fiz" ≈ "0",
  "B" de "Back-end" ≈ "8", "C" de "Conquistas".
- Verificação: build 0/0; Playwright 32/32; Lighthouse mobile 99/100/100/100, desktop 100/100/100/100.

## Rodada 4 — 2026-12-10 (pós-publicação)
- Site no ar em https://b4el.github.io (PR #1). Pages no modo "GitHub Actions" (o GitHub tinha ligado sozinho no modo legacy).
- Bug encontrado no ar: barra de XP sempre cheia. O minificador fundia `animation` + `animation-timeline` num shorthand
  que o Chrome descarta. Correção: timeline em regra separada (`.xp .xp-preenchimento`). Teste `tests/xp.spec.ts`
  (topo < 5%, meio ≈ 50%, fim > 95%) falha sem a correção.
- Aviso do Actions: `actions/deploy-pages@v4` roda em Node 20 (deprecado); atualizar quando houver versão nova.

## Rodada 5 — 2026-12-10 (revisão do português)
- 11 correções de texto do Gabriel no `pt.ts` (ex.: "Missões" no lugar de "Missões concluídas", "Codesenvolvi").
- Textos fixos que estavam nos componentes foram para o `pt.ts` (rótulos do estudo de caso, "Atributos", "PDF",
  "E-mail", nome do arquivo do currículo, rótulo do logo, endereço do JSON-LD). Links ganharam `tipo: 'repo' | 'demo'`
  (antes o ícone dependia do texto "Repositório").
- Regra: nenhum texto visível ou acessível fixo em componente; tudo em `src/data/*.ts`.
- Decisões da versão em inglês (rodada 6): rotas `/` e `/en/`, ids das seções em português nas duas, seletor PT | EN
  no topo (desktop) e no painel do menu (celular), sem sugestão automática de idioma, "Jovem Aprendiz" → "Young
  Apprentice", "Top seller on the CS team in renewals and referrals". Dois PRs: português primeiro, inglês depois.

## Próximos passos
- Gabriel cria o repo `b4el/b4el.github.io`, faz push e abre o PR (comandos no fim da rodada 1).
- Pages → Source: GitHub Actions.
- Depois do merge: conferir https://b4el.github.io e https://b4el.github.io/ray-tracer/.
- Versão em inglês (`src/data/en.ts` + seletor PT/EN).
