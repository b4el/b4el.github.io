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
  `public/curriculo.pdf` (cópia do `curriculo-site.pdf`) e `public/curriculo-en.pdf` (cópia do `curriculo-en-site.pdf`),
  ambos sem telefone — há teste que garante.
- Nada de personagens, sprites, logos, fontes ou músicas de jogos reais.
- **Nunca `git add -A` / `git add .`**: adicionar arquivos pelo nome e mostrar ao Gabriel a lista do que vai subir
  (`git diff --stat origin/<branch>..HEAD` + nomes) **antes de cada push**. Motivo: em 2026-12-10 um `git add -A` subiu
  o `resume-en.pdf` da raiz (com telefone) para a branch pública `feature/versao-em-ingles` (commit cdd72cc, removido por
  force-push). PDFs da raiz ficam fora do git (`/*.pdf` no `.gitignore`); os publicados ficam só em `public/`.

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

## Rodada 6 — 2026-12-10 (versão em inglês)
- i18n nativo do Astro: `pt` em `/` (sem prefixo), `en` em `/en/`. As duas rotas renderizam `Pagina.astro`;
  componentes pegam o texto com `conteudoPara(Astro.currentLocale)`. `en.ts` tem o tipo `Conteudo` (falta texto = build quebra).
- `<head>` por idioma: `lang`, canonical, hreflang (pt-BR, en, x-default → `/`), og:locale (+ alternate), OG image
  própria (`og-image-en.png`, gerada pelo `npm run og`). `public/sitemap.xml` lista as duas URLs com alternates.
- Seletor PT | EN: `SeletorIdioma.astro` no topo (desktop) e dentro do painel do `MenuPrincipal` (celular). Idioma atual
  com `aria-current="page"` + fundo âmbar + sublinhado (não só cor). Rótulos "Português"/"English" com `lang`.
- Manter a seção: script em `Pagina.astro` + `src/scripts/idioma.ts` usa o hash ou a seção visível. Sem JS, vai ao topo.
  Atenção nos testes: `locator.click()` do Playwright rola a página antes de clicar no topo sticky; usar `page.mouse.click`.
- Currículo na versão EN: `public/curriculo-en.pdf` (cópia do `curriculo-en-site.pdf`, sem telefone), baixado como
  `Gabriel-Leandro-da-Rosa-resume-EN.pdf`. Teste lê o texto copiável dos dois PDFs (pdfjs-dist): sem telefone, "C++",
  "C-pack" e o link do portfólio no idioma; e confere que cada versão do site aponta para o PDF do próprio idioma.
- Testes parametrizados por idioma (`IDIOMAS_TESTE` em `tests/util.ts`, textos vindos do `pt.ts`/`en.ts`) + `tests/i18n.spec.ts`.
- Verificação: build 0/0; Playwright 70/70; Lighthouse PT e EN: mobile 99/100/100/100, desktop 100/100/100/100.

## Rodada 7 — 2026-12-10 (segredo no celular e som da conquista)
- 5 toques/cliques no avatar do hero (`[data-segredo]`) em até 3 s desbloqueiam a mesma conquista do Konami (mesma
  caixa, medalha e localStorage). Lógica na island `Konami.tsx` (clique delegado no document). O avatar continua só
  imagem para leitor de tela (sem role/tabindex); pelo teclado existe o Konami. Pulinho de 4 px por toque (some com
  movimento reduzido pela regra global). `touch-action: manipulation` no avatar.
- Dica do rodapé: as duas versões (`ui.dica.teclado` / `ui.dica.toque`) vão no HTML; o CSS escolhe com
  `@media (hover: none) and (pointer: coarse)` (dispositivo de entrada principal). Sem JS e sem piscar.
- Som da conquista: "Arpejo de cristal" (opção A, escolhida pelo Gabriel ouvindo os .wav), composição original em Web
  Audio, triangular, ~0,8 s, pico ~-21 dBFS (`arpejoDeCristal` em `src/scripts/som.ts`). Toca só com o som do site
  ligado; desligado, a caixa mostra "Ouvir o som da conquista" (ícone pixel `somLigado`, não emoji), que toca uma vez
  sem ligar o som do site. Não depende de prefers-reduced-motion (decisão D4).
- Testes: `tests/segredo.spec.ts` (Pixel 7 emulado; confere antes que `pointer: coarse` está ativo). O som é verificado
  contando `OscillatorNode.start`. Conferido que os testes falham com 4 toques liberando e sem a media query.
- Verificação: build 0/0; Playwright 87/87; Lighthouse PT mobile 100/100/100/100, desktop 100/100/100/100;
  EN mobile 99/100/100/100, desktop 100/100/100/100.

## Rodada 8 — 2026-12-10 (ícones, cores, piscada e mapa)
- Ícones híbridos (decisão do Gabriel): títulos de Missões, Ficha e Jornada com espada, elmo e bandeira do Kenney
  1-Bit (CC0), recoloridos em âmbar + creme com contorno e recortados (grade 16, pixel de 3 px = 48 px). Baú, caneca,
  itens do inventário, status, troféu, cadeado, currículo e avatar continuam próprios. Interface (menu, fechar, som,
  tema, e-mail, GitHub, LinkedIn, demo, local) com pixelarticons (MIT) a 24 px; seguem a cor do texto (`.sprite-ui`).
  "Em andamento" mantém a ampulheta própria (a do pixelarticons parece um 8).
- `src/icons/icones.ts` é o ponto único (`NomeIcone`, `desenharIcone`, `ladoGrade`); o título usa `ladoGrade × 3`.
- Créditos: `<details>` no rodapé (PT/EN, textos em `ui.creditos`) + `public/licencas/pixelarticons.txt`. O título do
  bloco está em Inter: na Pixelify "Créditos" vira "0réditos".
- Cores: um âmbar só no escuro (`--ambar-texto` = `#ffb547`), foco âmbar `#8a4500` no claro, `--sprite-ambar` claro =
  `--ambar`, `--sprite-verde` escuro = `--verde`, tokens novos `--mapa` e `--veu` (fundo do diálogo). A OG image e o
  `theme-color` leem os tokens (`src/styles/tokens.ts`). Única cor fora dos tokens: `CORES_AVATAR` (personagem).
  Teste `visual.spec.ts` falha se aparecer hex ou rgb() solto em `src/` ou `scripts/`.
- Animação única nova: avatar do hero pisca (~150 ms a cada 5 s), camada `.palpebra`; some com movimento reduzido.
- Mapa atrás do hero: `public/mapa-hero.png` (PNG indexado de 1 bit, 3,3 KB, 1×) pintado com `mask` + `--mapa`,
  ampliado 2× com `image-rendering: pixelated`, só a partir de 64rem (abaixo, as caixas cortariam as peças).
  Gerado por `scripts/mapa-hero.mjs` a partir do tilesheet do 1-Bit Pack (não fica no repo); o script recusa peça
  fora das regiões livres, e o teste confere em 1024/1280/1440/1920, PT e EN, que nenhum pixel do mapa fica embaixo
  das caixas (conferido: com uma peça fora do lugar, o teste falha).
- Testes ajustados: Tab ignora conteúdo de `<details>` fechado; "1-Bit Pack" é nome igual nas duas línguas.
- Verificação: build 0/0; `tsc` limpo; Playwright 102/102; contraste AA; Lighthouse PT mobile 97–99 (variação entre
  execuções)/100/100/100, desktop 100/100/100/100; EN mobile 99–100/100/100/100, desktop 100/100/100/100.

## Rodada 9 — 2026-12-10 (mapa contínuo até o fim das Missões)
- O mapa do hero continua para baixo até o fim da seção Missões: um mapa só (64 × 90 células de 32 px), atrás de um
  `<div class="mundo">` que envolve Hero + Missões (Ficha, Inventário, Jornada e Taverna ficam fora). Cortado em dois
  arquivos na linha 23: `public/mapa-hero.png` (3,1 KB, `.hero::before`, a partir de 64rem) e `public/mapa-missoes.png`
  (8,1 KB, `.mundo::before` com `top: 736px`, só a partir de 80rem). Mesma grade → sem emenda. Em 1024–1279 as margens
  somem e sobrariam tufos soltos, por isso só o hero. Com `display: none` o navegador não baixa a máscara (teste de rede).
- Gerador renomeado: `scripts/mapa.mjs` (antes `mapa-hero.mjs`). Estrada sai do castelo, contorna a "Press Start",
  cruza a faixa entre hero e Missões e se divide: esquerda (casa → fortaleza do Omnichat → ponte sobre o riacho →
  acampamento da Missão secundária) e direita (masmorra com arco, muros, tochas e caveira; ruína no fim).
- Folga mínima de 1 célula (32 px) entre qualquer peça visível e qualquer caixa (+8 px de sombra) ou título, medida
  numa varredura de larguras (1024–1279 de 8 em 8, 1280–1920), PT e EN. Por causa dela a estrada de cima do hero
  desceu da linha 1 para a 0 (estava a ~16 px das caixas) e a bandeira dela foi para o canto do castelo.
- Ponte: guarda-corpo do Kenney (4,4) em três células, mais comprido que o riacho (a peça numa célula só não lia como ponte).
- Grade quadriculada continua só na Ficha e na Jornada; a Missões nunca teve (decisão do Gabriel: manter).
- Testes (`tests/visual.spec.ts`): folga pixel a pixel em 1024/1152/1279 (só hero) e 1280/1440/1920 (mapa inteiro),
  PT e EN; downloads por largura (390/1023 nada, 1024/1279 só hero, 1280 os dois); `.mundo` contém só hero + Missões.
  Conferido que falham: com o mapa antigo do hero (12/12), com uma peça encostada num card (6/6 em 1280+) e com a
  continuação ligada a partir de 64rem (3 testes).
- Verificação: build 0/0; `tsc` limpo; Playwright 111/111; contraste AA; Lighthouse PT mobile 100/100/100/100,
  desktop 100/100/100/100; EN mobile 99/100/100/100, desktop 100/100/100/100.

## Rodada 10 — 2026-12-10 (som no celular, branch fix/som-mobile)
- Bug real (iPhone + Safari): aparelho 1 sem som com a chave de silencioso ligada; aparelho 2 sem som nenhum.
  Os testes passavam porque o Playwright não toca áudio de verdade.
- Correções em `src/scripts/som.ts` (vale para blip, conquista pelo Konami/5 toques e botão "Ouvir"):
  - `destravar(paraTocar)` síncrono: cria o contexto e chama `resume()` dentro do handler do gesto;
  - `instalarDestrave()` (script de `Pagina.astro`, não island) registra `click`/`keydown` em captura no carregamento:
    destrava no 1º gesto sem esperar a hidratação (só com o som do site ligado);
  - só `click`/`keydown`: pointerdown/touchstart não contam como gesto de ativação no Chrome Android;
  - `resume()` antes de cada som se o estado não for "running" (antes só retomava "suspended"; o iOS usa "interrupted");
  - `window.AudioContext || window.webkitAudioContext` (iOS ≤ 14.4). Sem nenhum: botão de som com `aria-disabled`
    (continua focável) e aviso `ui.somIndisponivel` no toque; botão "Ouvir" some;
  - `navigator.audioSession.type = 'playback'` (Safari 16.4+) só quando a pessoa liga o som ou aperta "Ouvir"/"Tocar
    teste": essa categoria ignora a chave de silencioso, mas pausa a música de outros apps.
- Painel `?debug-som=1` (`src/scripts/debug-som.ts`, textos em `src/data/debug-som.ts`): estado do contexto, API, audioSession,
  último evento que destravou, erro ao criar, erro do `resume()`, som do site, userAgent e botão "Tocar teste"
  (blip forçado). Carregado com `import()` só com o parâmetro: sem ele, nem o chunk é baixado (teste de rede).
- `tests/som.spec.ts` (16): APIs instrumentadas (osciladores, `window.event` em cada `resume()`, estado forçado,
  webkit, sem Web Audio, audioSession simulada). Atenção: o Playwright injeta ouvintes pointerdown/touchstart próprios
  (hit target interceptor) e não clica em `aria-disabled` (usar foco + Enter).
  Conferido contra o código antigo (stash de `src/` + tirar `tests/som.spec.ts` do caminho, senão o `astro check`
  quebra o build e o teste roda no build novo): 12/16 falham; os 4 que passam já valiam antes (blip no desktop,
  painel ausente sem parâmetro, ouvintes em click).
- Teste no aparelho: `npm run preview -- --host` na rede local. Não verificado se `navigator.audioSession` exige HTTPS;
  se exigir, o item da chave de silencioso só é confirmado no ar, depois do merge.
- Verificação: build 0/0; `tsc` limpo; Playwright 127/127; contraste AA; Lighthouse PT e EN mobile/desktop 100/100/100/100.

## Rodada 11 — 2026-12-10 (avatar, RPG e cursor; "rodada 10" no prompt-rodada-rpg.txt; branch feature/avatar-e-rpg)
- Decisões do Gabriel: avatar com cabelo bagunçado (variação 1) + camiseta azul (variação 2); raridade sem "Comum"
  (Lendário = o que roda no Omnichat + Vite, Playwright, Vitest, JavaScript, HTML, CSS, Git/GitHub, Claude; SSH = Épico;
  tabela no conteudo.md); "Júnior" no conteudo.md; "Aberto a missões" MANTIDO; selo "Classe" removido e selos depois da
  linha da classe; Taverna com 2ª linha e GitHub como 4ª opção; amplificador ao lado do taverneiro; "Sim, vamos
  conversar" → #taverna; cursor opção A (seta + manopla).
- Personagem: `src/icons/personagem.ts` é a fonte única (avatar 32×48 por camadas com contorno automático, taverneiro,
  amplificador, cursor). `npm run personagem` gera `public/avatar.png` (sprite sheet 6 quadros lado a lado, 1,4 KB),
  `taverneiro.png`, `amplificador.png` e `public/cursor/{seta,mao}(-2x).png`; `npm run og` usa a cabeça (recorte 20×20)
  nos favicons e o corpo na OG image. Cores do personagem em `CORES_PERSONAGEM` (única exceção no teste de hex; o
  antigo `CORES_AVATAR`/grade `avatar`/pálpebras saíram do sprites.ts). Cursor usa cores dos tokens.
- Animação: CSS `steps` com background-position em % (quadro i = i × 20%), escala `--e` 3× no celular e 4× a partir de
  48rem. Ocioso: respira (1↔1b, 1,2 s) e pisca (~150 ms a cada 4,8 s). Clique/toque: classe `tocando` (acorde 3→4→3→1,
  400 ms) no lugar do pulinho; conquista: classe `comemorando` (antecipação 1b + quadro 5). Movimento reduzido: quadro 1.
  Logo do topo = mesmo sprite sheet (background-position da cabeça, 40 px).
- Fonte: o "C" (parecia 0) e o "G" (parecia 6) da Pixelify foram redesenhados em `scripts/fonte-cg.py` (fontTools, OFL,
  nome "b4el Pixel CG"): C com ganchos curtos; G com braço curto e barra reta do meio para a direita (sem o esporão).
  4 pesos em `src/fontes/` (~700 bytes; o Vite embute no CSS, sem requisição), primeiros em `--font-pixel` com
  `unicode-range: U+0043, U+0047`. Também na OG image. Licença em `public/licencas/pixelify-sans-OFL.txt` + crédito no
  rodapé ("Créditos dos ícones e da fonte"). `TextoPixel.astro` ficou (inofensivo; dá para aposentar depois).
- Taverna: fala no HTML inteiro (`.sr-only`) + letras visuais; `src/scripts/npc.ts` digita quando a fala entra na tela
  (IntersectionObserver, uma vez), clique na caixa ou Enter dentro dela pula; sem JS ou com movimento reduzido aparece
  direto. Imagens do retrato sem `loading="lazy"` (no print de página inteira sumiam).
- Cursor: regras fora de @layer em `global.css`, só em `(pointer: fine) and (not (prefers-contrast: more)) and (not
  (forced-colors: active))`; cursor de texto em p/li/títulos/dt/dd e campos; botão "Usar o cursor do sistema"
  (`AlternarCursor.tsx`, aria-pressed, localStorage `cursor`, aplicado no script do `<head>` antes da pintura).
- Mapa: o hero cresceu 118 px (791 → 909), então o corte entre os PNGs desceu da linha 23 para a 27 (`.mundo::before`
  top 864px) e tudo abaixo desceu 4 linhas (`scripts/mapa.mjs`, mapa 64 × 94). Tilesheet do Kenney estava na pasta
  temporária da sessão anterior. Folga de 32 px confirmada pelo teste em 1024–1920, PT e EN.
- Testes: `tests/rpg.spec.ts` (selos, raridade, NPC, CONTINUE?, acorde/conquista, logo, cursor + hotspot + alto contraste
  + celular, C/G abertos). Contraprova: o teste do C/G falha com a Pixelify original (93 e 21 pixels na faixa aberta);
  os de folga do mapa falhavam antes do deslocamento.
- Verificação: build 0/0; `tsc` limpo; contraste AA (tokens novos `--rar-epico`, `--rar-raro`); Playwright 147/147;
  Lighthouse PT mobile 97/100/100/100, desktop 100/100/100/100; EN mobile 99/100/100/100, desktop 100/100/100/100.
- Conferido no ar depois do merge (PR #10), PT e EN, 1440 e 390. Lighthouse do site publicado: PT mobile
  98/100/100/100, desktop 100/100/100/100; EN mobile 96/100/100/100, desktop 100/100/100/100.
- Pendente: testar no iPhone (5 toques, acorde e som).
- Ajuste antes do push: o "c" minúsculo também fechava ("Ficha" lia "Fioha" no menu; abertura de 66/1000, 35 no
  peso 700). Redesenhado no mesmo `scripts/fonte-cg.py`: barras de cima e de baixo retas até a borda, sem ganchos;
  `unicode-range` agora `U+0043, U+0047, U+0063` (CSS e OG image). Teste de canvas cobre C/G/c nos pesos 500–700
  (contraprova com a Pixelify original: falha nos 9) e outro confere via CDP que "Ficha", "Stack", "currículo" e
  "Conquistas" são desenhados pela "b4el Pixel CG" no menu de 1440 e no do celular. Atenção: o canvas só usa a face
  nova de um peso depois de `document.fonts.load` daquele peso. Playwright 149/149.

## Rodada 12 — 2026-12-11 (Grimório e ferramentas de agentes; "rodada 11" no prompt-rodada-ia.txt; branch feature/grimorio-ia)
- Decisões do Gabriel: Codex Raro, Orca Épico, Obsidian Épico (o vault tem o backlog e as decisões do Omnichat e é
  contexto do Claude no trabalho), Hermes Agent Raro (vira Épico com o assistente na VPS); missão "Assistente pessoal"
  agora cita o Hermes Agent e o modelo local (+ tag "Hermes Agent"); textos dos 6 passos aprovados; só "Codex".
- Seção Grimório (`Grimorio.astro`, dados em `grimorio` do pt/en) entre Inventário e Jornada: `<ol class="trilha">` com
  6 passos (ícone, número, título, uma linha). Celular: coluna com linha tracejada à esquerda; a partir de 64rem, 3 por
  linha com caminho tracejado. Número do passo em Inter (na Pixelify pequena o 2 e o 5 pareciam 8). Ícones novos e
  próprios: `grimorio` (livro, também no título), `lupa`, `bandeira`; os outros são pergaminho, bigorna e orbe.
  Regra: o Gabriel decide e revisa; nada de números sobre este portfólio (teste confere que os textos não têm dígitos).
- Menu: "Início" saiu (o logo leva ao topo; `secoes.inicio` não tem mais `menu`) e entrou "Grimório"/"Grimoire" antes
  da Jornada. Com 7 itens o menu quebrava em 2 linhas até em 1440. Entre 896 e 1279 ele já quebrava antes (não mudou).
- Fundo quadriculado alterna: Ficha sim, Inventário não, Grimório sim, Jornada não, Taverna sim.
- Testes: `tests/grimorio.spec.ts` (15). Contraprova: com "Início" de volta no menu, 6 falham (ordem e uma linha em
  1280/1440). `teclado.spec.ts` ajustado (o menu começa em Missões).
- Verificação: build 0/0; `tsc` limpo; contraste AA; Playwright 164/164; Lighthouse local PT mobile 98/100/100/100,
  desktop 100/100/100/100; EN mobile 99/100/100/100, desktop 100/100/100/100.

## Rodada 13 — 2026-12-11 (Ficha do personagem; prompt-rodada-ficha.txt; branch feature/ficha-personagem)
- Feita pelo Claude do app (o Claude Code estava fora), num clone do repositório; os arquivos foram copiados para a
  pasta e o commit/push ficou com o Gabriel.
- Resumo novo (PT/EN): agentes de IA (Claude Code e Codex orquestrados no Orca, vault no Obsidian como memória), o
  Gabriel decide e revisa. `conteudo.md` atualizado.
- "Missões ativas" / "Active quests": caixa embaixo do resumo (coluna da esquerda, `.ficha-coluna`), 3 itens do
  `ficha.missoesAtivas` com ícone de ampulheta e o status em texto para leitor de tela. Equilibra a altura com a
  coluna de atributos; as Conquistas continuam embaixo, em largura total.
- Fundo "quarto do personagem" (`scripts/quarto.mjs` → `public/quarto.png`, 4,4 KB, máscara de 1 bit): paredes de
  pedra com janelas e porta nas colunas 10 e 53, móveis entre a parede e as caixas (estantes, cama, baú, mesa, velas,
  barril, sofá), grama e árvores do lado de fora. Peças só nas colunas 0–13 e 51–63 (o conteúdo ocupa 15–48). Token
  `--quarto` nos dois temas. Só a partir de 88rem (1408 px); com o quarto à mostra a grade quadriculada da Ficha sai.
- Testes: `tests/ficha.spec.ts` (12): textos e itens em PT/EN, quarto só a partir de 1408 px (sem download antes),
  arquivo < 10 KB e folga de 32 px medida a partir dos pixels do PNG em 1408/1440/1600/1920. Contraprova: com um baú
  na coluna 14, a folga cai para 2 px e o teste falha.
- Verificação: build 0/0; contraste AA; Playwright 176/176; Lighthouse local 100/100/100/100 em PT e EN, mobile e
  desktop (rodado com o Chrome instalado).

## Rodada 14 — 2026-12-11 (cenários em todas as seções; branch feature/cenarios-secoes)
- Feita pelo Claude do app, a pedido do Gabriel ("fundo em todas as seções, não só em duas").
- `scripts/cenarios.mjs` gera 4 máscaras de 1 bit no esquema do quarto (mesma grade de 64 colunas, peças só nas
  colunas 0–13 e 51–63, token `--quarto`, só a partir de 88rem): `cenario-inventario.png` (armaria: tijolos,
  armas, escudos, arcos, poções, baús), `cenario-grimorio.png` (biblioteca do mago: estantes, velas, caveira,
  ampulheta, caldeirão; estrelas do lado de fora), `cenario-jornada.png` (estrada contínua de linha dupla nas
  colunas 10–12 e 51–53, com curvas por rotação — a 1ª versão, trilha pontilhada que pulava de coluna, ficou picotada —,
  árvores, barracas, fogueiras, placas) e `cenario-taverna.png` (mesas, barris, comida, garrafa,
  lareira). 2–5 KB cada. Alturas pela medida das seções a 1408–1920 px (PT e EN), com folga.
- CSS genérico `.secao-cenario` + `--cenario` por seção; com o cenário à mostra a grade quadriculada sai
  (Grimório e Taverna).
- `tests/cenarios.spec.ts` (13): só a partir de 1408 px (sem download antes), arquivos < 10 KB e folga de 32 px
  pelos pixels em 1408/1440/1600/1920, PT e EN. Contraprova: barril na coluna 14 → folga de 8 px, teste falha.
- Corrigido o crédito do Kenney (faltava a vírgula depois de "recoloridos" desde a Rodada 13).
- Coordenadas no tilesheet conferidas recortando as peças: a comida fica uma coluna à direita das cartas
  (33,16 carne; 34,16 queijo; 33,18 maçã; 34,20 cenoura; 33,19 garrafa).

## Rodada 15 — 2026-12-12 (estudo de caso do Omnichat; branch feature/omnichat-estudo)
- Feita pelo Claude do app, a partir do estudo de caso em HTML que o Gabriel montou. A Cashmiles autorizou mostrar as
  telas. Números confirmados por ele: desenvolvimento de ago a dez de 2026, ~730 commits dele (~70%), 6.252 testes,
  4 integrações (Meta, Guru, Hotmart, ClickUp — Hotmart agora pronta).
- Página própria no visual 8-bit: `/omnichat/` e `/en/omnichat/` (`src/pages/omnichat.astro`, `src/pages/en/omnichat.astro`),
  componente `src/components/EstudoOmnichat.astro`, textos em `src/data/omnichat.ts` (PT e EN), estilos em
  `src/styles/omnichat.css`. Seções: abertura com números e tela de Vendas, galeria de 6 telas (rolagem com encaixe,
  botões e setas do teclado), o que eu construí, como eu trabalhei, avatares 8-bit, RH, o que foi mais difícil.
- `public/omnichat/`: 17 imagens (504 KB), das telas dos testes do projeto (dados fictícios). Os dois nomes reais que
  apareciam (dois colegas) foram pixelados na imagem (blocos de 7 px) e conferidos ilegíveis.
- `Base.astro`, `Cabecalho.astro` e `SeletorIdioma.astro` ganharam a prop opcional `caminho` (página interna): canonical,
  hreflang e o seletor de idioma apontam para a mesma página; o menu e a marca levam às seções da inicial do idioma.
  Sem a prop, nada muda na página inicial.
- Card da missão principal: botão "Ver estudo de caso com telas"; Hotmart deixa de ser "em andamento"; sai o TODO dos
  prints; o de PRs vira só "número de usuários".
- Na Pixelify Sans o "~" parece traço ("-730"); nos números ele vai em Inter.
- `tests/omnichat.spec.ts` (12). Suíte do CI: 189 passando; astro check limpo.

## Rodada 16 — 2026-12-22 (números no card e currículos novos; branch feature/omnichat-numeros-cv)
- Feita pelo Claude do app. Card da Missão principal: o "Resultado" ganhou os números do estudo de caso (~730 commits,
  6.252 testes, 4 integrações, ago–dez de 2026), em PT e EN; `conteudo.md` igual.
- `public/curriculo.pdf` e `public/curriculo-en.pdf` regerados com a Hotmart como pronta (sem telefone, conferido).
- Entra também o commit do README "Featured: Omnichat case study", que foi enviado depois do merge do #16 e ficou fora do main.
- Suíte do CI: 189 passando; astro check limpo.

## Próximos passos
- PR #3 (revisão do português) aberto; depois do merge, conferir no ar.
- Gabriel revisa o `en.ts`; depois PR da versão em inglês.
