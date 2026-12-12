// Tipos do conteúdo do site. Um futuro en.ts deve seguir exatamente este formato.
import type { NomeIcone } from '@/icons/icones';

export type Status = 'concluida' | 'andamento';

export interface Link {
  rotulo: string;
  href: string;
  /** Define o ícone: cartucho (repositório) ou play (demo). */
  tipo: 'repo' | 'demo';
}

export interface SecaoTitulo {
  /** Nome RPG (fonte pixel). */
  rpg: string;
  /** Nome comum, para ninguém se perder. */
  comum: string;
  /** Texto curto do menu. */
  menu: string;
}

export interface PassoGrimorio {
  icone: NomeIcone;
  titulo: string;
  texto: string;
}

export interface Atributo {
  nome: string;
  valor: string;
}

export interface Conquista {
  titulo: string;
  descricao: string;
}

export interface MissaoPrincipal {
  titulo: string;
  subtitulo: string;
  rotulo: string;
  status: Status;
  statusTexto: string;
  problema: string;
  feitos: string[];
  stack: string[];
  resultado: string;
  /** Pendências visíveis no site (marcador "TODO:"). */
  todos: string[];
  observacao: string;
  /** Link para a página do estudo de caso (relativo ao início do idioma, ex.: 'omnichat/'). */
  estudo: { caminho: string; rotulo: string };
}

export interface Missao {
  titulo: string;
  status: Status;
  statusTexto: string;
  descricao: string[];
  stack: string[];
  links: Link[];
  observacao?: string;
  todos?: string[];
}

/** Raridade pelo uso real: lendário = em produção todo dia; épico = em projeto real; raro = projeto pessoal ou estudo. */
export type Raridade = 'lendario' | 'epico' | 'raro';

export interface ItemInventario {
  nome: string;
  raridade: Raridade;
}

export interface CategoriaInventario {
  nome: string;
  icone: NomeIcone;
  itens: ItemInventario[];
}

/** Selo da barra de status do hero (fatos, não porcentagem de habilidade). */
export interface Selo {
  rotulo: string;
  valor: string;
  /** "Aberto a missões": ganha ícone verde (além do texto, nunca só cor). */
  aberto?: boolean;
}

export interface Fase {
  periodo: string;
  titulo: string;
  local: string;
  descricao?: string;
  atual?: boolean;
  tipo: 'trabalho' | 'estudo';
}

export interface Conteudo {
  meta: {
    /** Atributo lang do <html> (pt-BR, en). */
    lang: string;
    /** Locale do Open Graph (pt_BR, en_US). */
    ogLocale: string;
    titulo: string;
    descricao: string;
    /** URL canônica desta versão. */
    url: string;
    /** Caminho da imagem de prévia (Open Graph) desta versão. */
    ogImagem: string;
    ogAlt: string;
  };
  perfil: {
    nome: string;
    apelido: string;
    classe: string;
    local: string;
    frase: string;
    email: string;
    linkedin: string;
    github: string;
    curriculo: string;
    /** Nome do arquivo ao baixar o currículo. */
    curriculoArquivo: string;
    avatarAlt: string;
    /** Endereço para os dados estruturados (schema.org). */
    endereco: { cidade: string; estado: string; pais: string };
  };
  ui: {
    pularConteudo: string;
    /** Rótulo acessível do logo "b4el" no topo. */
    marcaRotulo: string;
    /** Formato do currículo, exibido ao lado de "Baixar currículo". */
    curriculoFormato: string;
    rotuloEmail: string;
    /** Rótulo do grupo de links de idioma (PT | EN). */
    idiomaRotulo: string;
    menuAbrir: string;
    menuFechar: string;
    menuRotulo: string;
    temaParaClaro: string;
    temaParaEscuro: string;
    som: string;
    /** Aviso do botão de som quando o navegador não tem Web Audio (botão fica desativado). */
    somIndisponivel: string;
    status: Record<Status, string>;
    linkExterno: string;
    rodape: string;
    rodapeCodigo: string;
    /** Dica do rodapé. O CSS mostra uma ou outra conforme o dispositivo de entrada principal (já no HTML, sem JS). */
    dica: { teclado: string; toque: string };
    /** Bloco recolhível "Créditos dos ícones" no rodapé. */
    creditos: {
      titulo: string;
      /** Liga o nome do conjunto ao autor ("por" / "by"). */
      por: string;
      itens: { nome: string; url: string; autor: string; licenca: string; licencaUrl: string; uso: string }[];
      observacao: string;
    };
    konamiTitulo: string;
    konamiTexto: string;
    konamiFechar: string;
    /** Botão da caixa da conquista que toca o som (só aparece com o som do site desligado). */
    konamiOuvir: string;
    secretaBloqueada: string;
    secretaDica: string;
    faseAtual: string;
    /** Botão do topo (só com mouse) que troca o cursor 8-bit pelo do sistema; aria-pressed = cursor do sistema. */
    cursorSistema: string;
    /** Legenda da raridade do inventário. */
    raridade: { legenda: string; nomes: Record<Raridade, string>; descricoes: Record<Raridade, string> };
  };
  secoes: {
    /** O hero não aparece no menu (o logo leva ao topo). */
    inicio: Omit<SecaoTitulo, 'menu'>;
    missoes: SecaoTitulo;
    ficha: SecaoTitulo;
    inventario: SecaoTitulo;
    grimorio: SecaoTitulo;
    jornada: SecaoTitulo;
    taverna: SecaoTitulo;
  };
  hero: {
    menuTitulo: string;
    verMissoes: string;
    baixarCurriculo: string;
    /** Barra de status, depois da linha da classe. */
    selos: Selo[];
  };
  ficha: {
    resumo: string;
    /** "Missões ativas": o que estou fazendo agora (quest log), embaixo do resumo. */
    missoesAtivasTitulo: string;
    missoesAtivas: { texto: string; status: Status; statusTexto: string }[];
    atributosTitulo: string;
    atributos: Atributo[];
    conquistasTitulo: string;
    conquistas: Conquista[];
    conquistaSecreta: Conquista;
  };
  missoes: {
    /** Títulos dos blocos do estudo de caso. */
    rotulosCaso: { problema: string; feitos: string; stack: string; resultado: string };
    principal: MissaoPrincipal;
    outrasTitulo: string;
    outras: Missao[];
    secundariaTitulo: string;
    secundarias: Missao[];
  };
  inventario: CategoriaInventario[];
  /** Grimório: o fluxo de trabalho com agentes de IA, em passos (trilha). */
  grimorio: {
    /** Frase de abertura: quem decide e revisa é o Gabriel. */
    intro: string;
    passos: PassoGrimorio[];
  };
  jornada: Fase[];
  taverna: {
    /** NPC da Taverna: nome, fala (digitada letra por letra) e segunda linha. */
    npc: string;
    fala: string;
    fala2: string;
    /** Texto alternativo do retrato (taverneiro e amplificador). */
    retratoAlt: string;
    opcoes: { email: string; linkedin: string; github: string; curriculo: string };
  };
  /** Tela "CONTINUE?" antes do rodapé. */
  continuar: {
    titulo: string;
    texto: string;
    sim: string;
    voltar: string;
  };
}
