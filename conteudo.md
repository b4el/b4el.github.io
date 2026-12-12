# Conteúdo do portfólio — Gabriel Leandro da Rosa (b4el)

> Fonte única dos textos e fatos do site. Não inventar nada além daqui.
> Marcado com TODO = falta informação; deixar visível no site e me avisar.

## Identidade
- Nome: Gabriel Leandro da Rosa
- Apelido/usuário: b4el
- Classe: Desenvolvedor Full Stack · IA aplicada
- Nível: Júnior (confirmado pelo Gabriel na rodada 10)
- Status: aberto a missões (buscando vagas; mantido no site por decisão do Gabriel)
- Local: São José, SC, Brasil
- E-mail: gleandro764@gmail.com
- LinkedIn: https://linkedin.com/in/bielleandro2
- GitHub: https://github.com/b4el
- Currículo: curriculo.pdf (nesta pasta)

## Frase de entrada (hero)
Desenvolvo software que resolve problemas reais de atendimento e negócio — e já tenho um sistema em produção usado pela empresa inteira.

## Sobre (ficha do personagem)
Desenvolvedor full stack com software em produção: codesenvolvi o Omnichat, o CRM e sistema de atendimento que hoje roda a operação da Cashmiles. Trabalho com agentes de IA no dia a dia: Claude Code e Codex implementam, orquestrados no Orca, com o meu vault no Obsidian como memória; eu decido e reviso cada passo, com plano antes do código, pull request, code review e testes automatizados. Venho de Customer Success, então conheço por dentro os problemas que o software precisa resolver. Estudo Engenharia de Software e meu foco é IA aplicada e automação.

### Missões ativas (o que estou fazendo agora; atualizar quando mudar)
- Estudando Python e RAG (busca vetorial)
- Levando meu assistente (Hermes Agent) para uma VPS
- Evoluindo o Wanted Eggs (teste fechado)

- Classe: Desenvolvedor Full Stack
- Origem: Customer Success e web design
- Guilda atual: Cashmiles (antiga Reino Educação)
- Especialização: IA aplicada e automação
- Habilidade passiva: penso como o cliente
- Formação: Engenharia de Software — Estácio (out 2025 – em andamento)
- Idiomas: Português (nativo), Inglês (intermediário: conversação e leitura técnica), Alemão (básico)
- Fora do código: games (CoD, Fortnite, Elden Ring, The Witcher 3...), guitarra

## Missões (projetos)

### MISSÃO PRINCIPAL — Omnichat (Cashmiles) — Concluída / em produção, evoluindo
- Problema: o atendimento da empresa estava espalhado entre ChatSac, ClickUp e vários WhatsApps.
- O que eu fiz:
  - Co-desenvolvi com outro desenvolvedor o sistema que substituiu o ChatSac e o ClickUp e virou o CRM da empresa: WhatsApp (Meta Cloud API e Evolution API), clientes, tarefas, vendas e gamificação do time.
  - Sou responsável pelos módulos de Tarefas, Vendas, Integrações, Campanhas, menu e pela gamificação (Cashmiles Quest, com ranking e avatar 8-bit).
  - Painel administrativo de vendas com importação automática das plataformas Guru e Hotmart.
  - Cuido da VM de produção na AWS (Docker Compose com app, MySQL, Caddy e Evolution) e do deploy contínuo.
  - Chatbot de atendimento e envio automático de pesquisa de NPS.
  - Fluxo de engenharia: branch + pull request com code review, testes unitários, MySQL descartável para migrations, Playwright em 3 larguras de tela e 2 temas.
- Stack: TypeScript, React 19, Node/Express, tRPC, MySQL + Drizzle, Tailwind, shadcn/Radix, Docker, AWS, Playwright, Vitest.
- Resultado: virou o CRM oficial da empresa. De ago a dez de 2026: ~730 commits meus (~70% do projeto), 6.252 testes automatizados e 4 integrações (Meta, Guru, Hotmart e ClickUp). TODO: número de usuários.
- Código: privado (da empresa). Sem link de repositório.
- Prints: liberados pela Cashmiles (12/12/2026). Estudo de caso com telas em /omnichat/ e /en/omnichat/ (dados fictícios; dois nomes reais borrados).

### Ray tracer em C++ — Concluída
- Renderizador com BVH, multithread, materiais, texturas e modelos .obj; cenas descritas em Lua com sandbox; saída PNG.
- 42 testes automatizados, CI no GitHub Actions, tutorial em 6 etapas, página de comparação em Three.js.
- Stack: C++17, CMake, Lua 5.4, GoogleTest, GitHub Actions, GitHub Pages.
- Demo: https://b4el.github.io/ray-tracer/
- Repo: https://github.com/b4el/ray-tracer

### Jogo da forca em C++ — Concluída (missão secundária)
- Suporte a acentos com UTF-8 ("A" revela Á/Â/Ã), 20 testes, clang-format/clang-tidy, sanitizers, CI.
- Repo: https://github.com/b4el/jogo-da-forca

### Wanted Eggs — Em andamento (teste fechado)
- App para descobrir, catalogar e votar em segredos (easter eggs), glitches e builds de jogos, com busca de squad, em português.
- Back-end em Supabase com Row Level Security, Edge Functions; login com código por e-mail, Google e captcha (Cloudflare Turnstile).
- Stack: React Native, Expo, TypeScript, Supabase, EAS.
- Repo: privado. Demo: TODO (ainda em teste fechado — não publicar link por enquanto).

### Assistente pessoal com IA — Em andamento
- Assistente pessoal com o Hermes Agent e modelo local, integrado ao Claude; a próxima etapa é a implantação em VPS.
- Repo: TODO (quando publicar).

## Inventário (stack)
- Linguagens: TypeScript, JavaScript, C++ (C++17), SQL, Lua, HTML, CSS
- Front-end e mobile: React 19, Vite, Tailwind, shadcn/Radix, React Native, Expo
- Back-end e dados: Node.js, Express, tRPC, MySQL + Drizzle ORM, Supabase (Postgres, RLS, Edge Functions)
- Testes e qualidade: Playwright, Vitest, GoogleTest, clang-tidy, sanitizers, GitHub Actions
- Infraestrutura: Docker Compose, AWS, Caddy, deploy contínuo, SSH, Git/GitHub
- IA e automação: Claude, Claude Code, modelos locais, chatbots, Meta Cloud API (WhatsApp), Evolution API, Codex,
  Orca, Hermes Agent, Obsidian
  - Codex (OpenAI): agente de código; usado para montar parte do vault e em projetos pessoais.
  - Orca: ADE open source (stablyai/orca, MIT) onde o Gabriel orquestra os agentes de código (Claude Code, Codex etc.)
    em paralelo, cada um na sua git worktree.
  - Hermes Agent: agente de IA open source da Nous Research, com memória e skills que crescem com o uso; base do
    assistente pessoal.
  - Obsidian: base de conhecimento usada como contexto/memória dos agentes; o vault tem o backlog e as decisões do
    Omnichat e é contexto do Claude no trabalho.
- Produto: Customer Success, CRM, NPS/CSAT/churn, Figma, UX

## Raridade do inventário (rodada 10, confirmada pelo Gabriel)
Critério = uso real. Sem "Comum".
- Lendário (em produção todo dia): o que roda no Omnichat (TypeScript, React 19, Tailwind, shadcn/Radix, Node.js,
  Express, tRPC, MySQL + Drizzle ORM, Docker Compose, AWS, Caddy, deploy contínuo, Claude Code, chatbots,
  Meta Cloud API, Evolution API, Customer Success, CRM, NPS/CSAT/churn) + Vite, Playwright, Vitest, JavaScript,
  HTML, CSS, Git/GitHub, Claude.
- Épico (em projeto real): SQL, React Native, Expo, Supabase, SSH, Figma, UX, Orca, Obsidian.
- Raro (projeto pessoal ou estudo): C++, Lua, GoogleTest, clang-tidy, sanitizers, GitHub Actions, modelos locais,
  Codex, Hermes Agent (vira Épico quando o assistente estiver na VPS).
  (Rodada 12: Codex, Orca, Hermes Agent e Obsidian confirmados pelo Gabriel.)

## Grimório · Como eu trabalho com IA (rodada 12, textos aprovados pelo Gabriel)
Regra: o Gabriel decide e revisa; a IA acelera. Sem números sobre este portfólio.
- Abertura: Eu decido e reviso cada passo; os agentes aceleram o trabalho.
1. Memória: vault no Obsidian com meus projetos, decisões e regras, lido pelos agentes como contexto.
2. Planejar: discuto com o Claude e fecho o briefing: o prompt e o conteúdo.
3. Executar: Claude Code e Codex no Orca, em paralelo, cada um na sua worktree. Plano antes do código, com testes.
4. Revisar: eu reviso o plano, os prints e o diff; adiciono arquivo por arquivo e abro um PR.
5. Produção: merge, deploy e conferência no ar.
6. Assistente: meu agente pessoal com o Hermes Agent, a caminho de uma VPS.

## Jornada (experiência — mais recente primeiro)
- fev 2026 – atual · Analista de Customer Success e desenvolvedor do Omnichat — Cashmiles (antiga Reino Educação), Florianópolis/SC. Top vendas do time de CS em renovações e indicações; participei da criação do app da Cashmiles.
- out 2025 – atual · Engenharia de Software — Estácio
- mar 2025 – ago 2025 · Analista de Marketing Digital e Geração de Leads — Unixbank. Meta Ads, CRM e omnichannel, relatórios.
- jul 2024 – mar 2025 · Web Designer — Connect Art. Sites com WordPress, Elementor e Figma; SEO e usabilidade.
- 2019 – 2024 · Primeiras fases: Auxiliar Administrativo (BP Promotora), Jovem Aprendiz (C-pack, Fortlux, Angeloni).

## Conquistas (ideias)
- Primeiro deploy em produção
- Top vendas do time de CS
- 42 testes passando (ray tracer)
- Substituiu 2 ferramentas por um sistema próprio
