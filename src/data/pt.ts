// Conteúdo do site em português — fonte: conteudo.md.
// Edite os textos aqui; os componentes só leem este arquivo.
// Regra: nada de números, empresas, datas ou resultados que não estejam no conteudo.md.
import type { Conteudo } from './tipos';

export const pt: Conteudo = {
  meta: {
    lang: 'pt-BR',
    ogLocale: 'pt_BR',
    titulo: 'Gabriel Leandro da Rosa (b4el) — Desenvolvedor Full Stack · IA aplicada',
    descricao:
      'Portfólio de Gabriel Leandro da Rosa: desenvolvedor full stack com software em produção (Omnichat, o CRM da Cashmiles), focado em IA aplicada e automação.',
    url: 'https://b4el.github.io/',
    ogImagem: '/og-image.png',
    ogAlt: 'Gabriel Leandro da Rosa, desenvolvedor full stack e IA aplicada — portfólio em estilo 8-bit',
  },
  perfil: {
    nome: 'Gabriel Leandro da Rosa',
    apelido: 'b4el',
    classe: 'Desenvolvedor Full Stack · IA aplicada',
    local: 'São José, SC, Brasil',
    frase:
      'Desenvolvo software que resolve problemas reais de atendimento e negócio — e já tenho um sistema em produção usado pela empresa inteira.',
    email: 'gleandro764@gmail.com',
    linkedin: 'https://linkedin.com/in/bielleandro2',
    github: 'https://github.com/b4el',
    curriculo: '/curriculo.pdf',
    curriculoArquivo: 'Gabriel-Leandro-da-Rosa-curriculo.pdf',
    avatarAlt: 'Avatar 8-bit de Gabriel (provisório)',
    endereco: { cidade: 'São José', estado: 'SC', pais: 'BR' },
  },
  ui: {
    pularConteudo: 'Pular para o conteúdo',
    marcaRotulo: 'b4el — início',
    curriculoFormato: 'PDF',
    rotuloEmail: 'E-mail',
    idiomaRotulo: 'Idioma',
    menuAbrir: 'Abrir menu',
    menuFechar: 'Fechar menu',
    menuRotulo: 'Seções do site',
    temaParaClaro: 'Mudar para o tema claro',
    temaParaEscuro: 'Mudar para o tema escuro',
    som: 'Som de blip',
    somIndisponivel: 'Som indisponível neste navegador',
    status: { concluida: 'Concluída', andamento: 'Em andamento' },
    linkExterno: '(abre em nova aba)',
    rodape: 'Feito com Astro, React, TypeScript e Tailwind.',
    rodapeCodigo: 'Ver o código do site',
    creditos: {
      titulo: 'Créditos dos ícones',
      por: 'por',
      itens: [
        {
          nome: 'pixelarticons',
          url: 'https://github.com/halfmage/pixelarticons',
          autor: 'Gerrit Halfmann',
          licenca: 'Licença MIT',
          licencaUrl: '/licencas/pixelarticons.txt',
          uso: 'Ícones de interface: menu, som, tema, e-mail, GitHub, LinkedIn, demo e local.',
        },
        {
          nome: '1-Bit Pack',
          url: 'https://kenney.nl/assets/1-bit-pack',
          autor: 'Kenney',
          licenca: 'CC0 (domínio público)',
          licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.pt_BR',
          uso: 'Espada, elmo e bandeira dos títulos (recoloridos) e as peças do mapa do início e das Missões.',
        },
      ],
      observacao: 'Os outros ícones e o personagem foram desenhados para este site. GitHub e LinkedIn são marcas dos seus donos.',
    },
    dica: {
      teclado: 'Dica: esta página guarda um segredo. Digite no teclado um código clássico dos videogames para descobri-lo.',
      toque: 'Dica: esta página guarda um segredo. Toque 5 vezes no personagem para descobri-lo.',
    },
    konamiTitulo: 'Conquista secreta desbloqueada!',
    konamiTexto:
      'Caçador de easter eggs: você achou o segredo desta página. É o mesmo espírito do Wanted Eggs, meu app para catalogar segredos de jogos.',
    konamiFechar: 'Voltar ao jogo',
    konamiOuvir: 'Ouvir o som da conquista',
    secretaBloqueada: '???',
    secretaDica: 'Conquista secreta ainda bloqueada.',
    faseAtual: 'Fase atual',
  },
  secoes: {
    inicio: { rpg: 'Press Start', comum: 'Início', menu: 'Início' },
    missoes: { rpg: 'Missões', comum: 'Projetos', menu: 'Missões' },
    ficha: { rpg: 'Ficha do personagem', comum: 'Sobre mim', menu: 'Ficha' },
    inventario: { rpg: 'Inventário', comum: 'Stack e competências', menu: 'Inventário' },
    jornada: { rpg: 'Jornada', comum: 'Experiência e formação', menu: 'Jornada' },
    taverna: { rpg: 'Taverna', comum: 'Contato', menu: 'Taverna' },
  },
  hero: {
    menuTitulo: 'Press Start',
    verMissoes: 'Ver missões',
    baixarCurriculo: 'Baixar currículo',
  },
  ficha: {
    atributosTitulo: 'Atributos',
    resumo:
      'Desenvolvedor full stack com software em produção: codesenvolvi o Omnichat, o sistema de CRM e atendimento que hoje roda a operação da Cashmiles. Trabalho com desenvolvimento assistido por IA (Claude Code), seguindo um processo de engenharia: plano antes do código, branch e pull request, code review e testes automatizados. Venho de Customer Success, então conheço por dentro os problemas que o software precisa resolver. Estudante de Engenharia de Software, com foco em automação e IA aplicada.',
    atributos: [
      { nome: 'Classe', valor: 'Desenvolvedor Full Stack' },
      { nome: 'Origem', valor: 'Customer Success e web design' },
      { nome: 'Guilda atual', valor: 'Cashmiles (antiga Reino Educação)' },
      { nome: 'Especialização', valor: 'IA aplicada e automação' },
      { nome: 'Habilidade passiva', valor: 'Penso como o cliente' },
      { nome: 'Formação', valor: 'Engenharia de Software — Estácio (out 2025 – em andamento)' },
      { nome: 'Idiomas', valor: 'Português (nativo), inglês (básico), alemão (básico)' },
      { nome: 'Base', valor: 'São José, SC, Brasil' },
      { nome: 'Fora do código', valor: 'Games (CoD, Fortnite, Elden Ring, The Witcher 3…) e guitarra' },
    ],
    conquistasTitulo: 'Conquistas',
    conquistas: [
      { titulo: 'Primeiro deploy em produção', descricao: 'Omnichat no ar, rodando a operação da Cashmiles.' },
      { titulo: 'Substituiu 2 ferramentas', descricao: 'O Omnichat substituiu o ChatSac e o ClickUp.' },
      { titulo: 'Top vendas do time de CS', descricao: 'Em renovações e indicações, na Cashmiles.' },
      { titulo: '42 testes passando', descricao: 'Suíte automatizada do ray tracer em C++.' },
    ],
    conquistaSecreta: {
      titulo: 'Caçador de easter eggs',
      descricao: 'Você achou o código secreto desta página.',
    },
  },
  missoes: {
    rotulosCaso: { problema: 'Problema', feitos: 'O que eu fiz', stack: 'Stack', resultado: 'Resultado' },
    principal: {
      titulo: 'Omnichat',
      subtitulo: 'CRM e atendimento da Cashmiles',
      rotulo: 'Missão principal',
      status: 'concluida',
      statusTexto: 'Em produção, evoluindo',
      problema:
        'O atendimento da empresa estava espalhado entre ChatSac, ClickUp e vários WhatsApps.',
      feitos: [
        'Codesenvolvi com outro desenvolvedor o sistema que substituiu o ChatSac e o ClickUp e virou o CRM da empresa: WhatsApp (Meta Cloud API e Evolution API), clientes, tarefas, vendas e gamificação do time.',
        'Sou responsável pelos módulos de Tarefas, Vendas, Integrações e Campanhas, pelo menu e pela gamificação (Cashmiles Quest, com ranking e avatar 8-bit).',
        'Painel administrativo de vendas com importação automática da plataforma Guru (Hotmart em andamento).',
        'Cuido da VM de produção na AWS (Docker Compose com app, MySQL, Caddy e Evolution) e do deploy contínuo.',
        'Chatbot de atendimento e envio automático de pesquisa de NPS.',
        'Fluxo de engenharia: branch + pull request com code review, testes unitários, MySQL descartável para migrations, Playwright em 3 larguras de tela e 2 temas.',
      ],
      stack: [
        'TypeScript', 'React 19', 'Node/Express', 'tRPC', 'MySQL + Drizzle', 'Tailwind',
        'shadcn/Radix', 'Docker', 'AWS', 'Playwright', 'Vitest',
      ],
      resultado: 'Virou o CRM oficial da empresa.',
      todos: [
        'número de usuários e de PRs do Omnichat',
        'prints de tela (só depois do OK da Cashmiles, sem nenhum dado de cliente)',
      ],
      observacao: 'O código é privado (pertence à empresa), por isso não há link do repositório.',
    },
    outrasTitulo: 'Outras missões',
    outras: [
      {
        titulo: 'Ray tracer em C++',
        status: 'concluida',
        statusTexto: 'Concluída',
        descricao: [
          'Renderizador com BVH, multithread, materiais, texturas e modelos .obj; cenas descritas em Lua com sandbox; saída PNG.',
          '42 testes automatizados, CI no GitHub Actions, tutorial em 6 etapas e página de comparação em Three.js.',
        ],
        stack: ['C++17', 'CMake', 'Lua 5.4', 'GoogleTest', 'GitHub Actions', 'GitHub Pages'],
        links: [
          { rotulo: 'Ver demo', href: 'https://b4el.github.io/ray-tracer/', tipo: 'demo' },
          { rotulo: 'Repositório', href: 'https://github.com/b4el/ray-tracer', tipo: 'repo' },
        ],
      },
      {
        titulo: 'Wanted Eggs',
        status: 'andamento',
        statusTexto: 'Em andamento (teste fechado)',
        descricao: [
          'App para descobrir, catalogar e votar em segredos (easter eggs), glitches e builds de jogos, com busca de squad, em português.',
          'Back-end em Supabase com Row Level Security e Edge Functions; login com código por e-mail, Google e captcha (Cloudflare Turnstile).',
        ],
        stack: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'EAS'],
        links: [],
        observacao: 'Repositório privado.',
        todos: ['link da demo (quando sair do teste fechado)'],
      },
      {
        titulo: 'Assistente pessoal com IA',
        status: 'andamento',
        statusTexto: 'Em andamento',
        descricao: [
          'Assistente com modelo de linguagem local integrado ao Claude; a próxima etapa é a implantação em VPS.',
        ],
        stack: ['IA', 'Modelos locais', 'Claude'],
        links: [],
        todos: ['link do repositório (quando publicar)'],
      },
    ],
    secundariaTitulo: 'Missão secundária',
    secundarias: [
      {
        titulo: 'Jogo da forca em C++',
        status: 'concluida',
        statusTexto: 'Concluída',
        descricao: [
          'Suporte a acentos com UTF-8 ("A" revela Á/Â/Ã), 20 testes, clang-format/clang-tidy, sanitizers e CI.',
        ],
        stack: ['C++', 'UTF-8', 'clang-tidy', 'Sanitizers', 'CI'],
        links: [{ rotulo: 'Repositório', href: 'https://github.com/b4el/jogo-da-forca', tipo: 'repo' }],
      },
    ],
  },
  inventario: [
    { nome: 'Linguagens', icone: 'pergaminho', itens: ['TypeScript', 'JavaScript', 'C++ (C++17)', 'SQL', 'Lua', 'HTML', 'CSS'] },
    { nome: 'Front-end e mobile', icone: 'gema', itens: ['React 19', 'Vite', 'Tailwind', 'shadcn/Radix', 'React Native', 'Expo'] },
    { nome: 'Back-end e dados', icone: 'banco', itens: ['Node.js', 'Express', 'tRPC', 'MySQL + Drizzle ORM', 'Supabase (Postgres, RLS, Edge Functions)'] },
    { nome: 'Testes e qualidade', icone: 'escudo', itens: ['Playwright', 'Vitest', 'GoogleTest', 'clang-tidy', 'Sanitizers', 'GitHub Actions'] },
    { nome: 'Infraestrutura', icone: 'bigorna', itens: ['Docker Compose', 'AWS', 'Caddy', 'Deploy contínuo', 'SSH', 'Git/GitHub'] },
    { nome: 'IA e automação', icone: 'orbe', itens: ['Claude', 'Claude Code', 'Modelos locais', 'Chatbots', 'Meta Cloud API (WhatsApp)', 'Evolution API'] },
    { nome: 'Produto', icone: 'moeda', itens: ['Customer Success', 'CRM', 'NPS/CSAT/churn', 'Figma', 'UX'] },
  ],
  jornada: [
    {
      periodo: 'fev 2026 – atual',
      titulo: 'Analista de Customer Success e desenvolvedor do Omnichat',
      local: 'Cashmiles (antiga Reino Educação) · Florianópolis/SC',
      descricao:
        'Top vendas do time de CS em renovações e indicações; participei da criação do app da Cashmiles.',
      atual: true,
      tipo: 'trabalho',
    },
    {
      periodo: 'out 2025 – atual',
      titulo: 'Engenharia de Software',
      local: 'Estácio',
      atual: true,
      tipo: 'estudo',
    },
    {
      periodo: 'mar 2025 – ago 2025',
      titulo: 'Analista de Marketing Digital e Geração de Leads',
      local: 'Unixbank',
      descricao: 'Campanhas no Meta Ads, gestão do CRM e do omnichannel e relatórios para o comercial.',
      tipo: 'trabalho',
    },
    {
      periodo: 'jul 2024 – mar 2025',
      titulo: 'Web Designer',
      local: 'Connect Art',
      descricao: 'Sites com WordPress, Elementor e Figma, com foco em SEO e usabilidade.',
      tipo: 'trabalho',
    },
    {
      periodo: '2019 – 2024',
      titulo: 'Primeiras fases',
      local: 'BP Promotora, C-pack, Fortlux e Angeloni',
      descricao: 'Auxiliar Administrativo (BP Promotora) e Jovem Aprendiz (C-pack, Fortlux, Angeloni).',
      tipo: 'trabalho',
    },
  ],
  taverna: {
    texto:
      'Busco vagas de desenvolvedor full stack júnior e de IA aplicada e automação. Fale comigo por e-mail ou pelo LinkedIn, ou baixe meu currículo.',
  },
};
