// Textos do painel de diagnóstico de som (?debug-som=1). Ficam fora do pt.ts/en.ts porque o painel é carregado
// sob demanda: sem o parâmetro na URL, nem este arquivo nem o painel chegam ao navegador.
export interface TextosDebugSom {
  titulo: string;
  estado: string;
  naoCriado: string;
  api: string;
  nenhuma: string;
  sessao: string;
  sessaoAusente: string;
  ultimoEvento: string;
  erroCriar: string;
  erroResume: string;
  somDoSite: string;
  ligado: string;
  desligado: string;
  navegador: string;
  tocarTeste: string;
}

export const textosDebugSom: Record<'pt' | 'en', TextosDebugSom> = {
  pt: {
    titulo: 'Diagnóstico de som',
    estado: 'Estado do áudio',
    naoCriado: 'ainda não criado (toque em algo)',
    api: 'API',
    nenhuma: 'nenhuma',
    sessao: 'audioSession',
    sessaoAusente: 'não existe',
    ultimoEvento: 'Último evento que destravou',
    erroCriar: 'Erro ao criar',
    erroResume: 'Erro do resume()',
    somDoSite: 'Som do site',
    ligado: 'ligado',
    desligado: 'desligado',
    navegador: 'userAgent',
    tocarTeste: 'Tocar teste',
  },
  en: {
    titulo: 'Sound diagnostics',
    estado: 'Audio state',
    naoCriado: 'not created yet (tap something)',
    api: 'API',
    nenhuma: 'none',
    sessao: 'audioSession',
    sessaoAusente: 'missing',
    ultimoEvento: 'Last unlocking event',
    erroCriar: 'Creation error',
    erroResume: 'resume() error',
    somDoSite: 'Site sound',
    ligado: 'on',
    desligado: 'off',
    navegador: 'userAgent',
    tocarTeste: 'Play test',
  },
};
