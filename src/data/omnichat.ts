// Estudo de caso do Omnichat (página /omnichat/ e /en/omnichat/).
// Fonte: o estudo de caso que o Gabriel montou (omnichat-estudo-de-caso.html), com os dados confirmados por ele
// em 12/12/2026: desenvolvimento de agosto a dezembro de 2026, ~730 commits dele (~70%), 6.252 testes, Hotmart pronta.
// As telas são dos testes automáticos do projeto (dados fictícios); dois nomes reais foram borrados nas imagens.
// A Cashmiles autorizou mostrar as telas.
import type { Idioma } from './index';

export interface Imagem {
  src: string;
  alt: string;
  largura: number;
  altura: number;
}

export interface EstudoOmnichat {
  meta: { titulo: string; descricao: string };
  voltar: string;
  rotulo: string;
  titulo: string;
  lead: string;
  papel: string[];
  numeros: { valor: string; texto: string }[];
  numerosTitulo: string;
  capa: Imagem & { legenda: string };
  telas: {
    titulo: string;
    sub: string;
    anterior: string;
    proxima: string;
    galeriaRotulo: string;
    itens: (Imagem & { titulo: string; texto: string; celular?: boolean })[];
  };
  construi: { titulo: string; modulos: { titulo: string; texto: string }[] };
  trabalhei: { titulo: string; passos: { titulo: string; texto: string }[] };
  avatares: {
    titulo: string;
    texto: string;
    destaques: Imagem[];
    mini: Imagem[];
    pontos: { forte: string; texto: string }[];
    tela: Imagem;
  };
  rh: { titulo: string; texto: string; telas: (Imagem & { legenda: string })[] };
  dificil: { titulo: string; itens: { titulo: string; problema: string; solucao: string }[]; rotuloSolucao: string };
  nota: string;
  cta: { texto: string; botao: string };
}

const tela = (src: string, alt: string, largura = 1200, altura = 750): Imagem => ({ src, alt, largura, altura });
const miniAvatares = (alt: string): Imagem[] =>
  ['09', '10', '11', '12', '13'].map((n) => ({ src: `/omnichat/avatar-${n}.png`, alt, largura: 38, altura: 38 }));

const pt: EstudoOmnichat = {
  meta: {
    titulo: 'Omnichat: estudo de caso | Gabriel Leandro da Rosa',
    descricao:
      'Como construí em dupla o Omnichat, o CRM e sistema de atendimento da Cashmiles: telas, números, integrações, processo com IA e o que foi mais difícil.',
  },
  voltar: 'Voltar ao portfólio',
  rotulo: 'Estudo de caso · Missão principal',
  titulo: 'Omnichat: o atendimento da Cashmiles num só lugar',
  lead:
    'Sistema interno de atendimento e CRM: WhatsApp oficial e não oficial, esteira de conversas, clientes, vendas, tarefas e gamificação da equipe. Construído em dupla, em produção e usado todo dia pelo time de CS.',
  papel: ['Desenvolvedor full stack', 'Ago–dez de 2026', 'Dupla + infra', 'Trabalho com IA (Claude Code)'],
  numerosTitulo: 'Números do projeto',
  numeros: [
    { valor: '~730', texto: 'commits meus (~70% dos commits)' },
    { valor: '6.252', texto: 'testes automatizados passando' },
    { valor: '4', texto: 'integrações externas (Meta, Guru, Hotmart, ClickUp)' },
    { valor: '3 × 2', texto: 'larguras × temas em cada tela testada' },
  ],
  capa: {
    ...tela(
      '/omnichat/vendas.webp',
      'Painel de Vendas do Omnichat em tema escuro, com projeção do mês, gráficos por dia e mês a mês e ranking da equipe, com dados fictícios',
      1200,
      1300,
    ),
    legenda: 'Painel de Vendas: projeção do mês, vendas por dia, mês a mês e ranking (dados fictícios).',
  },
  telas: {
    titulo: 'Telas',
    sub: 'Geradas pelos próprios testes automáticos do projeto, com dados fictícios. Os dois nomes reais que apareciam foram borrados.',
    anterior: 'Anterior',
    proxima: 'Próxima',
    galeriaRotulo: 'Galeria de telas',
    itens: [
      {
        ...tela('/omnichat/esteira.webp', 'Esteira de atendimento com cartões de conversa, conversa aberta e painel do cliente'),
        titulo: 'Esteira de atendimento',
        texto: 'Cartões por produto e etapa, assumir e transferir, conversa e ficha do cliente lado a lado.',
      },
      {
        ...tela('/omnichat/whatsapp.webp', 'Conversa no WhatsApp oficial com resposta citando a mensagem do cliente'),
        titulo: 'WhatsApp oficial (Meta)',
        texto: 'Responder citando, janela de 24 h, foco que volta para a caixa depois de enviar.',
      },
      {
        ...tela('/omnichat/templates.webp', 'Formulário de novo template do WhatsApp com prévia em balão'),
        titulo: 'Templates da Meta pela tela',
        texto: 'Criar e mandar para aprovação com as regras da Meta conferidas antes, e prévia em balão.',
      },
      {
        ...tela('/omnichat/tarefas-lote.webp', 'Revisão de tarefas em massa antes de criar'),
        titulo: 'Tarefas em massa',
        texto: 'Uma tarefa por conversa ou por pessoa, com prévia, duplicadas fora e tudo ou nada no banco.',
      },
      {
        ...tela('/omnichat/quest.webp', 'Ranking da gamificação com meta da equipe e painéis'),
        titulo: 'Gamificação (Quest)',
        texto: 'Milinhas por tarefa no prazo, ranking, meta da equipe, avatar e ícones em pixel art.',
      },
      {
        ...tela('/omnichat/celular.webp', 'Conversa aberta no celular', 390, 844),
        titulo: 'No celular',
        texto: 'Cada tela testada a 390 px.',
        celular: true,
      },
    ],
  },
  construi: {
    titulo: 'O que eu construí',
    modulos: [
      { titulo: 'Vendas e relatórios', texto: 'Painel do Admin, vendas da equipe e da empresa (Guru e Hotmart), projeção do mês e clientes novos.' },
      { titulo: 'Integrações', texto: 'Guru, Hotmart, Meta (templates e citação) e ClickUp; leitura automática com retomada e limite de chamadas.' },
      { titulo: 'Tarefas e Quest', texto: 'Tarefas em massa, entrega obrigatória, ranking, prêmios e avatar.' },
      { titulo: 'Interface', texto: 'Menu por módulos, tema escuro e vidro, cartões da esteira, acessibilidade AA.' },
      { titulo: 'RH', texto: 'Equipe, remuneração do mês, contratos em PDF, notas fiscais e calendário de folgas.' },
      { titulo: 'Stack', texto: 'TypeScript, React 19, Tailwind, tRPC, MySQL + Drizzle, Playwright, Docker, AWS.' },
    ],
  },
  trabalhei: {
    titulo: 'Como eu trabalhei',
    passos: [
      { titulo: 'Plano antes de código', texto: 'Cada mudança começa num plano curto com decisões numeradas, aprovado antes de programar.' },
      { titulo: 'IA como par de programação', texto: 'Prompts escritos e revisados por mim; o Claude Code implementa, eu reviso cada resultado.' },
      { titulo: 'Teste em toda largura', texto: 'Testes de ponta a ponta em 1440, 960 e 390 px, claro e escuro, com contraste AA e corte medido com Range.' },
      { titulo: 'Um PR por vez', texto: 'Revisão, CI verde, merge e conferência em produção antes do próximo.' },
    ],
  },
  avatares: {
    titulo: 'Avatares em 8 bits',
    texto:
      'Cada pessoa da equipe monta o próprio avatar em pixel art. Peças novas liberam sozinhas quando ela sobe de categoria na gamificação.',
    destaques: [
      { src: '/omnichat/avatar-sorriso.webp', alt: 'Avatar em pixel art com sorriso aberto', largura: 208, altura: 208 },
      { src: '/omnichat/avatar-quepe.webp', alt: 'Avatar em pixel art com quepe de piloto', largura: 208, altura: 208 },
    ],
    mini: miniAvatares('Avatar em pixel art'),
    pontos: [
      { forte: 'Rosto, cabelo, roupa e acessórios', texto: 'com prévia na hora e botão de sortear.' },
      { forte: 'Peças bloqueadas', texto: 'mostram o que falta para liberar.' },
      { forte: 'Aparece em todo lugar:', texto: 'ranking, menu e perfil.' },
    ],
    tela: tela('/omnichat/meu-avatar.webp', 'Tela Meu avatar com acessórios em pixel art'),
  },
  rh: {
    titulo: 'RH dentro do mesmo sistema',
    texto:
      'Um módulo próprio para a equipe: remuneração do mês, adiantamentos, bônus, contratos e folgas, com valores visíveis só para Admin.',
    telas: [
      {
        ...tela('/omnichat/rh-equipe.webp', 'Tela Equipe com total a pagar no mês e tabela de remuneração'),
        legenda: 'Fechamento do mês: total a pagar, adiantamentos, quem já recebeu e exportação para Excel.',
      },
      {
        ...tela('/omnichat/rh-contrato.webp', 'Perfil de uma pessoa da equipe na aba Contrato'),
        legenda: 'Perfil da pessoa: dados, metas, remuneração, notas fiscais, contrato vigente e histórico, folgas.',
      },
    ],
  },
  dificil: {
    titulo: 'O que foi mais difícil',
    rotuloSolucao: 'Solução:',
    itens: [
      {
        titulo: 'Plataformas sem aviso',
        problema: 'A Guru deixou de avisar as vendas e a Hotmart esconde reembolsos se você não pedir cada status.',
        solucao: 'leitura automática a cada 15 min, releitura diária de 180 dias, retomada de onde parou e respeito ao limite de chamadas.',
      },
      {
        titulo: 'Tela cortada',
        problema: 'Nomes, datas e a caixa de mensagem se espremiam em telas médias e no celular.',
        solucao: 'teste automático que mede o corte de verdade e roda em 3 larguras e 2 temas.',
      },
      {
        titulo: 'Coordenação',
        problema: 'Duas pessoas e duas IAs mexendo nas mesmas telas.',
        solucao: 'backlog sincronizado num arquivo compartilhado e plano aprovado antes de cada PR.',
      },
    ],
  },
  nota:
    'Projeto privado da Cashmiles, em produção desde 2026, mostrado aqui com autorização da empresa. As telas usam só dados fictícios dos testes; nenhum dado de cliente ou código-fonte é mostrado.',
  cta: { texto: 'Quer conversar sobre o projeto?', botao: 'Falar comigo' },
};

const en: EstudoOmnichat = {
  meta: {
    titulo: 'Omnichat: case study | Gabriel Leandro da Rosa',
    descricao:
      'How I co-built Omnichat, the CRM and customer service system that runs Cashmiles: screens, numbers, integrations, AI workflow and the hardest parts.',
  },
  voltar: 'Back to portfolio',
  rotulo: 'Case study · Main quest',
  titulo: 'Omnichat: all of Cashmiles’ customer service in one place',
  lead:
    'An internal customer service system and CRM: official and unofficial WhatsApp, a conversation queue, customers, sales, tasks and team gamification. Built by a team of two, in production and used every day by the CS team.',
  papel: ['Full stack developer', 'Aug–Dec 2026', 'Team of two + infra', 'AI-assisted (Claude Code)'],
  numerosTitulo: 'Project numbers',
  numeros: [
    { valor: '~730', texto: 'commits of mine (~70% of all commits)' },
    { valor: '6,252', texto: 'automated tests passing' },
    { valor: '4', texto: 'external integrations (Meta, Guru, Hotmart, ClickUp)' },
    { valor: '3 × 2', texto: 'widths × themes on every tested screen' },
  ],
  capa: {
    ...tela(
      '/omnichat/vendas.webp',
      'Omnichat Sales dashboard in dark theme, with the month forecast, daily and month-over-month charts and the team ranking, with fictional data',
      1200,
      1300,
    ),
    legenda: 'Sales dashboard: month forecast, daily sales, month over month and ranking (fictional data).',
  },
  telas: {
    titulo: 'Screens',
    sub: 'Generated by the project’s own automated tests, with fictional data. The two real names that showed up were blurred.',
    anterior: 'Previous',
    proxima: 'Next',
    galeriaRotulo: 'Screen gallery',
    itens: [
      {
        ...tela('/omnichat/esteira.webp', 'Customer service queue with conversation cards, an open conversation and the customer panel'),
        titulo: 'Customer service queue',
        texto: 'Cards by product and stage, take over and transfer, conversation and customer profile side by side.',
      },
      {
        ...tela('/omnichat/whatsapp.webp', 'Official WhatsApp conversation with a reply quoting the customer’s message'),
        titulo: 'Official WhatsApp (Meta)',
        texto: 'Quoted replies, the 24-hour window, and focus that returns to the input after sending.',
      },
      {
        ...tela('/omnichat/templates.webp', 'New WhatsApp template form with a chat-bubble preview'),
        titulo: 'Meta templates from the UI',
        texto: 'Create and submit for approval with Meta’s rules checked first, plus a chat-bubble preview.',
      },
      {
        ...tela('/omnichat/tarefas-lote.webp', 'Review of bulk tasks before creating them'),
        titulo: 'Bulk tasks',
        texto: 'One task per conversation or per person, with a preview, duplicates left out and all-or-nothing in the database.',
      },
      {
        ...tela('/omnichat/quest.webp', 'Gamification ranking with the team goal and panels'),
        titulo: 'Gamification (Quest)',
        texto: 'Points for on-time tasks, ranking, team goal, avatar and pixel art icons.',
      },
      {
        ...tela('/omnichat/celular.webp', 'Open conversation on a phone', 390, 844),
        titulo: 'On mobile',
        texto: 'Every screen tested at 390 px.',
        celular: true,
      },
    ],
  },
  construi: {
    titulo: 'What I built',
    modulos: [
      { titulo: 'Sales and reports', texto: 'Admin dashboard, team and company sales (Guru and Hotmart), month forecast and new customers.' },
      { titulo: 'Integrations', texto: 'Guru, Hotmart, Meta (templates and quoted replies) and ClickUp; automatic polling with resume and rate limits.' },
      { titulo: 'Tasks and Quest', texto: 'Bulk tasks, required proof of delivery, ranking, rewards and avatar.' },
      { titulo: 'Interface', texto: 'Module-based menu, dark and glass themes, queue cards, AA accessibility.' },
      { titulo: 'HR', texto: 'Team, monthly pay, PDF contracts, invoices and a days-off calendar.' },
      { titulo: 'Stack', texto: 'TypeScript, React 19, Tailwind, tRPC, MySQL + Drizzle, Playwright, Docker, AWS.' },
    ],
  },
  trabalhei: {
    titulo: 'How I worked',
    passos: [
      { titulo: 'Plan before code', texto: 'Every change starts with a short plan with numbered decisions, approved before any coding.' },
      { titulo: 'AI as a pair programmer', texto: 'I write and review the prompts; Claude Code implements and I review every result.' },
      { titulo: 'Test at every width', texto: 'End-to-end tests at 1440, 960 and 390 px, light and dark, with AA contrast and clipping measured with Range.' },
      { titulo: 'One PR at a time', texto: 'Review, green CI, merge and a check in production before the next one.' },
    ],
  },
  avatares: {
    titulo: '8-bit avatars',
    texto:
      'Everyone on the team builds their own pixel art avatar. New pieces unlock on their own when they move up a tier in the gamification.',
    destaques: [
      { src: '/omnichat/avatar-sorriso.webp', alt: 'Pixel art avatar with a big smile', largura: 208, altura: 208 },
      { src: '/omnichat/avatar-quepe.webp', alt: 'Pixel art avatar with a pilot cap', largura: 208, altura: 208 },
    ],
    mini: miniAvatares('Pixel art avatar'),
    pontos: [
      { forte: 'Face, hair, outfit and accessories', texto: 'with a live preview and a randomize button.' },
      { forte: 'Locked pieces', texto: 'show what is still needed to unlock them.' },
      { forte: 'Shows up everywhere:', texto: 'ranking, menu and profile.' },
    ],
    tela: tela('/omnichat/meu-avatar.webp', 'My avatar screen with pixel art accessories'),
  },
  rh: {
    titulo: 'HR in the same system',
    texto:
      'A dedicated module for the team: monthly pay, advances, bonuses, contracts and days off, with amounts visible only to Admins.',
    telas: [
      {
        ...tela('/omnichat/rh-equipe.webp', 'Team screen with the total to pay this month and the pay table'),
        legenda: 'Month close: total to pay, advances, who has been paid and an Excel export.',
      },
      {
        ...tela('/omnichat/rh-contrato.webp', 'A team member’s profile on the Contract tab'),
        legenda: 'Person profile: details, goals, pay, invoices, current contract and history, days off.',
      },
    ],
  },
  dificil: {
    titulo: 'What was hardest',
    rotuloSolucao: 'Fix:',
    itens: [
      {
        titulo: 'Platforms that stay silent',
        problema: 'Guru stopped notifying sales, and Hotmart hides refunds unless you ask for each status.',
        solucao: 'automatic polling every 15 min, a daily 180-day re-read, resuming where it stopped and respecting rate limits.',
      },
      {
        titulo: 'Clipped screens',
        problema: 'Names, dates and the message box got squeezed on medium screens and on phones.',
        solucao: 'an automated test that measures real clipping and runs at 3 widths and 2 themes.',
      },
      {
        titulo: 'Coordination',
        problema: 'Two people and two AIs changing the same screens.',
        solucao: 'a backlog synced in a shared file and a plan approved before every PR.',
      },
    ],
  },
  nota:
    'A private Cashmiles project, in production since 2026, shown here with the company’s permission. The screens use only fictional test data; no customer data or source code is shown.',
  cta: { texto: 'Want to talk about the project?', botao: 'Get in touch' },
};

const porIdioma: Record<Idioma, EstudoOmnichat> = { pt, en };

export function estudoOmnichat(idioma: Idioma): EstudoOmnichat {
  return porIdioma[idioma];
}
