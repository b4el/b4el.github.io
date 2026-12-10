// Site content in English — translation of pt.ts (source of facts: conteudo.md).
// Same type as pt.ts: TypeScript fails the build if any text is missing.
// Rule: natural recruiter-facing English, no inflated facts; tech and product names stay as they are.
import type { Conteudo } from './tipos';

export const en: Conteudo = {
  meta: {
    lang: 'en',
    ogLocale: 'en_US',
    titulo: 'Gabriel Leandro da Rosa (b4el) — Full Stack Developer · Applied AI',
    descricao:
      'Portfolio of Gabriel Leandro da Rosa: full stack developer with software in production (Omnichat, the CRM at Cashmiles), focused on applied AI and automation.',
    url: 'https://b4el.github.io/en/',
    ogImagem: '/og-image-en.png',
    ogAlt: 'Gabriel Leandro da Rosa, full stack developer and applied AI — 8-bit style portfolio',
  },
  perfil: {
    nome: 'Gabriel Leandro da Rosa',
    apelido: 'b4el',
    classe: 'Full Stack Developer · Applied AI',
    local: 'São José, SC, Brazil',
    frase:
      'I build software that solves real customer service and business problems — and I already have a system in production used by the entire company.',
    email: 'gleandro764@gmail.com',
    linkedin: 'https://linkedin.com/in/bielleandro2',
    github: 'https://github.com/b4el',
    curriculo: '/curriculo-en.pdf',
    curriculoArquivo: 'Gabriel-Leandro-da-Rosa-resume-EN.pdf',
    avatarAlt: '8-bit avatar of Gabriel (placeholder)',
    endereco: { cidade: 'São José', estado: 'SC', pais: 'BR' },
  },
  ui: {
    pularConteudo: 'Skip to content',
    marcaRotulo: 'b4el — home',
    curriculoFormato: 'PDF',
    rotuloEmail: 'Email',
    idiomaRotulo: 'Language',
    menuAbrir: 'Open menu',
    menuFechar: 'Close menu',
    menuRotulo: 'Site sections',
    temaParaClaro: 'Switch to light theme',
    temaParaEscuro: 'Switch to dark theme',
    som: 'Blip sound',
    somIndisponivel: 'Sound not available in this browser',
    status: { concluida: 'Completed', andamento: 'In progress' },
    linkExterno: '(opens in a new tab)',
    rodape: 'Built with Astro, React, TypeScript and Tailwind.',
    rodapeCodigo: 'View this site’s source code',
    creditos: {
      titulo: 'Icon credits',
      por: 'by',
      itens: [
        {
          nome: 'pixelarticons',
          url: 'https://github.com/halfmage/pixelarticons',
          autor: 'Gerrit Halfmann',
          licenca: 'MIT License',
          licencaUrl: '/licencas/pixelarticons.txt',
          uso: 'Interface icons: menu, sound, theme, email, GitHub, LinkedIn, demo and location.',
        },
        {
          nome: '1-Bit Pack',
          url: 'https://kenney.nl/assets/1-bit-pack',
          autor: 'Kenney',
          licenca: 'CC0 (public domain)',
          licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
          uso: 'Sword, helmet and flag in the section titles (recolored) and the map tiles behind the home and Quests sections.',
        },
      ],
      observacao: 'The other icons and the character were drawn for this site. GitHub and LinkedIn are trademarks of their owners.',
    },
    dica: {
      teclado: 'Tip: this page hides a secret. Type a classic video game code on your keyboard to find it.',
      toque: 'Tip: this page hides a secret. Tap the character 5 times to find it.',
    },
    konamiTitulo: 'Secret achievement unlocked!',
    konamiTexto:
      'Easter egg hunter: you found the secret on this page. Same spirit as Wanted Eggs, my app for cataloging video game secrets.',
    konamiFechar: 'Back to the game',
    konamiOuvir: 'Play achievement sound',
    secretaBloqueada: '???',
    secretaDica: 'Secret achievement still locked.',
    faseAtual: 'Current stage',
  },
  secoes: {
    inicio: { rpg: 'Press Start', comum: 'Home', menu: 'Home' },
    missoes: { rpg: 'Quests', comum: 'Projects', menu: 'Quests' },
    ficha: { rpg: 'Character Sheet', comum: 'About me', menu: 'Character' },
    inventario: { rpg: 'Inventory', comum: 'Stack & skills', menu: 'Inventory' },
    jornada: { rpg: 'Journey', comum: 'Experience & education', menu: 'Journey' },
    taverna: { rpg: 'Tavern', comum: 'Contact', menu: 'Tavern' },
  },
  hero: {
    menuTitulo: 'Press Start',
    verMissoes: 'View quests',
    baixarCurriculo: 'Download résumé',
  },
  ficha: {
    atributosTitulo: 'Attributes',
    resumo:
      'Full stack developer with software in production: I co-developed Omnichat, the CRM and customer service system that now runs Cashmiles’ day-to-day operations. I work with AI-assisted development (Claude Code), following an engineering process: plan before code, branches and pull requests, code review and automated tests. I come from Customer Success, so I know firsthand the problems software needs to solve. Software Engineering student, focused on automation and applied AI.',
    atributos: [
      { nome: 'Class', valor: 'Full Stack Developer' },
      { nome: 'Origin', valor: 'Customer Success and web design' },
      { nome: 'Current guild', valor: 'Cashmiles (formerly Reino Educação)' },
      { nome: 'Specialization', valor: 'Applied AI and automation' },
      { nome: 'Passive skill', valor: 'I think like the customer' },
      { nome: 'Education', valor: 'Software Engineering — Estácio (Oct 2025 – in progress)' },
      { nome: 'Languages', valor: 'Portuguese (Native), English (Basic), German (Basic)' },
      { nome: 'Home base', valor: 'São José, SC, Brazil' },
      { nome: 'Off the keyboard', valor: 'Games (CoD, Fortnite, Elden Ring, The Witcher 3…) and guitar' },
    ],
    conquistasTitulo: 'Achievements',
    conquistas: [
      { titulo: 'First production deploy', descricao: 'Omnichat is live, running operations at Cashmiles.' },
      { titulo: 'Replaced 2 tools', descricao: 'Omnichat replaced ChatSac and ClickUp.' },
      { titulo: 'Top seller on the CS team', descricao: 'In renewals and referrals, at Cashmiles.' },
      { titulo: '42 tests passing', descricao: 'Automated test suite for the C++ ray tracer.' },
    ],
    conquistaSecreta: {
      titulo: 'Easter egg hunter',
      descricao: 'You found the secret code on this page.',
    },
  },
  missoes: {
    rotulosCaso: { problema: 'Problem', feitos: 'What I did', stack: 'Stack', resultado: 'Result' },
    principal: {
      titulo: 'Omnichat',
      subtitulo: 'CRM and customer service at Cashmiles',
      rotulo: 'Main quest',
      status: 'concluida',
      statusTexto: 'In production, evolving',
      problema:
        'Customer service at the company was scattered across ChatSac, ClickUp and several WhatsApp accounts.',
      feitos: [
        'Together with another developer, I built the system that replaced ChatSac and ClickUp and became the company’s CRM: WhatsApp (Meta Cloud API and Evolution API), customers, tasks, sales and team gamification.',
        'I’m responsible for the Tasks, Sales, Integrations and Campaigns modules, the menu and the gamification (Cashmiles Quest, with a leaderboard and an 8-bit avatar).',
        'Built the sales admin dashboard with automatic imports from Guru (Hotmart integration in progress).',
        'I maintain the production VM on AWS (Docker Compose with the app, MySQL, Caddy and Evolution) and the continuous deployment pipeline.',
        'Built a customer service chatbot and automated NPS surveys.',
        'Engineering workflow: branch + pull request with code review, unit tests, a disposable MySQL database for testing migrations, Playwright across 3 screen widths and 2 themes.',
      ],
      stack: [
        'TypeScript', 'React 19', 'Node/Express', 'tRPC', 'MySQL + Drizzle', 'Tailwind',
        'shadcn/Radix', 'Docker', 'AWS', 'Playwright', 'Vitest',
      ],
      resultado: 'It became the company’s official CRM.',
      todos: [
        'number of Omnichat users and PRs',
        'screenshots (only after Cashmiles approves, with no customer data)',
      ],
      observacao: 'The code is private (owned by the company), so there is no repository link.',
    },
    outrasTitulo: 'Other quests',
    outras: [
      {
        titulo: 'Ray tracer in C++',
        status: 'concluida',
        statusTexto: 'Completed',
        descricao: [
          'Renderer with BVH, multithreading, materials, textures and .obj models; scenes described in sandboxed Lua; PNG output.',
          '42 automated tests, CI on GitHub Actions, a 6-step tutorial and a comparison page built with Three.js.',
        ],
        stack: ['C++17', 'CMake', 'Lua 5.4', 'GoogleTest', 'GitHub Actions', 'GitHub Pages'],
        links: [
          { rotulo: 'View demo', href: 'https://b4el.github.io/ray-tracer/', tipo: 'demo' },
          { rotulo: 'Repository', href: 'https://github.com/b4el/ray-tracer', tipo: 'repo' },
        ],
      },
      {
        titulo: 'Wanted Eggs',
        status: 'andamento',
        statusTexto: 'In progress (closed testing)',
        descricao: [
          'App to discover, catalog and vote on video game secrets (easter eggs), glitches and builds, with a squad finder, in Portuguese.',
          'Supabase back end with Row Level Security and Edge Functions; sign-in with an email code, Google and captcha (Cloudflare Turnstile).',
        ],
        stack: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'EAS'],
        links: [],
        observacao: 'Private repository.',
        todos: ['demo link (once closed testing ends)'],
      },
      {
        titulo: 'Personal AI assistant',
        status: 'andamento',
        statusTexto: 'In progress',
        descricao: [
          'Assistant with a local language model integrated with Claude; the next step is deploying it to a VPS.',
        ],
        stack: ['AI', 'Local models', 'Claude'],
        links: [],
        todos: ['repository link (once published)'],
      },
    ],
    secundariaTitulo: 'Side quest',
    secundarias: [
      {
        titulo: 'Hangman game in C++',
        status: 'concluida',
        statusTexto: 'Completed',
        descricao: [
          'Accent support with UTF-8 ("A" reveals Á/Â/Ã), 20 tests, clang-format/clang-tidy, sanitizers and CI.',
        ],
        stack: ['C++', 'UTF-8', 'clang-tidy', 'Sanitizers', 'CI'],
        links: [{ rotulo: 'Repository', href: 'https://github.com/b4el/jogo-da-forca', tipo: 'repo' }],
      },
    ],
  },
  inventario: [
    { nome: 'Languages', icone: 'pergaminho', itens: ['TypeScript', 'JavaScript', 'C++ (C++17)', 'SQL', 'Lua', 'HTML', 'CSS'] },
    { nome: 'Front end & mobile', icone: 'gema', itens: ['React 19', 'Vite', 'Tailwind', 'shadcn/Radix', 'React Native', 'Expo'] },
    { nome: 'Back end & data', icone: 'banco', itens: ['Node.js', 'Express', 'tRPC', 'MySQL + Drizzle ORM', 'Supabase (Postgres, RLS, Edge Functions)'] },
    { nome: 'Testing & quality', icone: 'escudo', itens: ['Playwright', 'Vitest', 'GoogleTest', 'clang-tidy', 'Sanitizers', 'GitHub Actions'] },
    { nome: 'Infrastructure', icone: 'bigorna', itens: ['Docker Compose', 'AWS', 'Caddy', 'Continuous deployment', 'SSH', 'Git/GitHub'] },
    { nome: 'AI & automation', icone: 'orbe', itens: ['Claude', 'Claude Code', 'Local models', 'Chatbots', 'Meta Cloud API (WhatsApp)', 'Evolution API'] },
    { nome: 'Product', icone: 'moeda', itens: ['Customer Success', 'CRM', 'NPS/CSAT/churn', 'Figma', 'UX'] },
  ],
  jornada: [
    {
      periodo: 'Feb 2026 – present',
      titulo: 'Customer Success Analyst and Omnichat developer',
      local: 'Cashmiles (formerly Reino Educação) · Florianópolis, SC',
      descricao:
        'Top seller on the CS team in renewals and referrals; took part in building the Cashmiles app.',
      atual: true,
      tipo: 'trabalho',
    },
    {
      periodo: 'Oct 2025 – present',
      titulo: 'Software Engineering',
      local: 'Estácio',
      atual: true,
      tipo: 'estudo',
    },
    {
      periodo: 'Mar 2025 – Aug 2025',
      titulo: 'Digital Marketing and Lead Generation Analyst',
      local: 'Unixbank',
      descricao: 'Meta Ads campaigns, CRM and omnichannel management, and reports for the sales team.',
      tipo: 'trabalho',
    },
    {
      periodo: 'Jul 2024 – Mar 2025',
      titulo: 'Web Designer',
      local: 'Connect Art',
      descricao: 'Websites with WordPress, Elementor and Figma, focused on SEO and usability.',
      tipo: 'trabalho',
    },
    {
      periodo: '2019 – 2024',
      titulo: 'Early career',
      local: 'BP Promotora, C-pack, Fortlux and Angeloni',
      descricao: 'Administrative Assistant (BP Promotora) and Young Apprentice (C-pack, Fortlux, Angeloni).',
      tipo: 'trabalho',
    },
  ],
  taverna: {
    texto:
      'I’m looking for junior roles in full stack development and in applied AI and automation. Reach me by email or on LinkedIn, or download my résumé.',
  },
};
