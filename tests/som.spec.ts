import { devices, expect, test, type Browser, type Page } from '@playwright/test';
import { textosDebugSom } from '../src/data/debug-som';
import { esperarIslands, IDIOMAS_TESTE } from './util';

// Rodada 10: som no celular. O Playwright não toca áudio de verdade, então as APIs são instrumentadas:
// conta os osciladores iniciados, registra em qual evento cada resume() rodou (window.event), força o estado do
// contexto (suspended/interrupted), simula o Safari antigo (só webkitAudioContext), a falta de Web Audio e a
// navigator.audioSession do Safari 16.4+.

const { defaultBrowserType: _ignorado, ...CELULAR } = devices['Pixel 7'];
const DESKTOP = { viewport: { width: 1440, height: 900 } };
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

interface Simulacao {
  api?: 'AudioContext' | 'webkitAudioContext' | 'nenhuma';
  /** Estado forçado do contexto (o resume não muda): testa a retomada antes de cada som. */
  estado?: 'suspended' | 'interrupted';
  /** Cria navigator.audioSession = { type: 'auto' }, como no Safari 16.4+. */
  sessao?: boolean;
}

function SIMULAR({ api = 'AudioContext', estado, sessao = false }: Simulacao) {
  type W = Window & Record<string, unknown> & { event?: Event };
  const w = window as unknown as W;
  const resumes: (string | null)[] = [];
  const ouvintes: string[] = [];
  Object.assign(w, { __notas: 0, __resumes: resumes, __ouvintes: ouvintes });
  // Ouvintes registrados no document e na window (para conferir que nenhum é pointerdown/touchstart).
  const adicionar = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (this: EventTarget, tipo: string, ...resto: unknown[]) {
    // Ignora os ouvintes que o próprio Playwright injeta para simular cliques (hit target interceptor).
    const doPlaywright = /HitTargetInterceptor|InjectedScript/.test(new Error().stack ?? '');
    if ((this === document || this === window) && !doPlaywright) ouvintes.push(tipo);
    return (adicionar as (...a: unknown[]) => void).call(this, tipo, ...resto);
  } as typeof EventTarget.prototype.addEventListener;
  const iniciar = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (...a: Parameters<OscillatorNode['start']>) {
    (w.__notas as number)++;
    return iniciar.apply(this, a);
  };
  const AC = window.AudioContext;
  const retomar = AC.prototype.resume;
  AC.prototype.resume = function () {
    resumes.push(w.event?.type ?? null);
    return retomar.call(this);
  };
  if (estado) Object.defineProperty(AC.prototype, 'state', { configurable: true, get: () => estado });
  if (api !== 'AudioContext') delete (w as Partial<W>).AudioContext;
  if (api === 'webkitAudioContext') w.webkitAudioContext = AC;
  if (sessao) Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { type: 'auto' } });
}

async function abrirSom(
  browser: Browser,
  { opcoes = DESKTOP, caminho = '/', som = 'desligado', sim = {} as Simulacao, islands = true } = {},
) {
  const ctx = await browser.newContext(opcoes);
  const page = await ctx.newPage();
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript((s) => localStorage.setItem('som', s), som);
  await page.addInitScript(SIMULAR, sim);
  await page.goto(caminho);
  if (islands) await esperarIslands(page, ['AlternarSom', 'Konami']);
  return { ctx, page, erros };
}

const ler = <T,>(page: Page, nome: string) => page.evaluate((n) => (window as unknown as Record<string, T>)[n]!, nome);
const notas = (page: Page) => ler<number>(page, '__notas');
const resumes = (page: Page) => ler<(string | null)[]>(page, '__resumes');
const tipoSessao = (page: Page) =>
  page.evaluate(() => (navigator as Navigator & { audioSession?: { type: string } }).audioSession?.type);

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  const botaoSom = (page: Page) => page.getByRole('button', { name: c.ui.som, exact: false }).first();

  test(`[${codigo}] ligar o som toca o blip no próprio clique`, async ({ browser }) => {
    const { ctx, page, erros } = await abrirSom(browser, { caminho });
    await botaoSom(page).click();
    await expect(botaoSom(page)).toHaveAttribute('aria-pressed', 'true');
    expect(await notas(page)).toBeGreaterThan(0);
    expect(erros).toEqual([]);
    await ctx.close();
  });

  test(`[${codigo}] Safari antigo: usa webkitAudioContext`, async ({ browser }) => {
    const { ctx, page, erros } = await abrirSom(browser, {
      caminho: `${caminho}?debug-som=1`,
      sim: { api: 'webkitAudioContext' },
    });
    expect(await page.evaluate(() => typeof window.AudioContext)).toBe('undefined');
    await botaoSom(page).click();
    expect(await notas(page)).toBeGreaterThan(0);
    await expect(page.locator('#debug-som')).toContainText('webkitAudioContext');
    expect(erros).toEqual([]);
    await ctx.close();
  });

  test(`[${codigo}] sem Web Audio: botão de som desativado com aviso, sem "Ouvir" e sem erro`, async ({ browser }) => {
    const { ctx, page, erros } = await abrirSom(browser, { caminho, sim: { api: 'nenhuma' } });
    const botao = page.getByRole('button', { name: `${c.ui.som}: ${c.ui.somIndisponivel}` });
    await expect(botao).toHaveAttribute('aria-disabled', 'true');
    await expect(botao).not.toHaveAttribute('aria-pressed');
    // aria-disabled continua focável e ativável (o Playwright não clica em aria-disabled; Enter faz o mesmo clique).
    await botao.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status').filter({ hasText: c.ui.somIndisponivel })).toBeVisible();
    for (const k of KONAMI) await page.keyboard.press(k);
    await expect(page.getByRole('dialog', { name: c.ui.konamiTitulo })).toBeVisible();
    await expect(page.getByRole('button', { name: c.ui.konamiOuvir })).toHaveCount(0);
    expect(erros).toEqual([]);
    await ctx.close();
  });

  test(`[${codigo}] painel ?debug-som=1: estado, API, sessão, evento, erros, userAgent e "Tocar teste"`, async ({ browser }) => {
    const t = textosDebugSom[codigo];
    const { ctx, page } = await abrirSom(browser, { caminho: `${caminho}?debug-som=1`, sim: { sessao: true } });
    const painel = page.getByRole('complementary', { name: t.titulo });
    await expect(painel).toBeVisible();
    for (const rotulo of [t.estado, t.api, t.sessao, t.ultimoEvento, t.erroCriar, t.erroResume, t.navegador]) {
      await expect(painel.locator('dt', { hasText: rotulo })).toHaveCount(1);
    }
    await expect(painel).toContainText(t.naoCriado);
    await expect(painel).toContainText(await page.evaluate(() => navigator.userAgent));
    // "Tocar teste" toca mesmo com o som do site desligado, e o painel mostra o resultado.
    await painel.getByRole('button', { name: t.tocarTeste }).click();
    expect(await notas(page)).toBeGreaterThan(0);
    await expect(painel.locator('dd').nth(0)).toHaveText('running');
    await expect(painel.locator('dd').nth(1)).toHaveText('AudioContext');
    await expect(painel.locator('dd').nth(2)).toHaveText('playback');
    await expect(painel.locator('dd').nth(3)).toHaveText('click');
    await expect(painel).toContainText(t.desligado);
    await ctx.close();
  });
}

test('sem ?debug-som=1 o painel não aparece e o código dele nem é baixado', async ({ browser }) => {
  const ctx = await browser.newContext(DESKTOP);
  const page = await ctx.newPage();
  const baixados: string[] = [];
  page.on('request', (r) => baixados.push(r.url()));
  await page.goto('/?debug-som=0');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#debug-som')).toHaveCount(0);
  expect(baixados.filter((u) => u.includes('debug-som') && !u.includes('?debug-som'))).toEqual([]);
  await ctx.close();
});

test('o painel registra o erro ao criar o contexto', async ({ browser }) => {
  const { ctx, page } = await abrirSom(browser, { caminho: '/?debug-som=1', sim: { api: 'nenhuma' } });
  await page.locator('#debug-som').getByRole('button').click();
  await expect(page.locator('#debug-som dd').nth(0)).toHaveText('erro');
  await expect(page.locator('#debug-som')).toContainText('Web Audio indisponível');
  await ctx.close();
});

test('o painel registra a rejeição do resume()', async ({ browser }) => {
  const { ctx, page } = await abrirSom(browser, { caminho: '/?debug-som=1', sim: { estado: 'interrupted' } });
  await page.evaluate(() => {
    AudioContext.prototype.resume = () => Promise.reject(new DOMException('teste de recusa', 'NotAllowedError'));
  });
  await page.locator('#debug-som').getByRole('button').click();
  await expect(page.locator('#debug-som dd').nth(5)).toHaveText('NotAllowedError: teste de recusa');
  await ctx.close();
});

for (const estado of ['suspended', 'interrupted'] as const) {
  test(`contexto "${estado}" (troca de app, tela bloqueada): resume() antes de cada som, dentro do gesto`, async ({ browser }) => {
    const { ctx, page } = await abrirSom(browser, { som: 'ligado', sim: { estado } });
    await page.locator('.hero-frase').click(); // gesto sem som: só destrava
    await botaoSomQualquer(page).click(); // desliga
    await botaoSomQualquer(page).click(); // liga de novo: blip
    for (const k of KONAMI) await page.keyboard.press(k); // conquista com som
    const r = await resumes(page);
    // Cada som (e o primeiro gesto) retomou o contexto, sempre dentro de um click ou keydown.
    expect(r.length).toBeGreaterThanOrEqual(4);
    expect(r.every((tipo) => tipo === 'click' || tipo === 'keydown')).toBe(true);
    expect(r).toContain('keydown');
    expect(await notas(page)).toBeGreaterThan(0);
    await ctx.close();
  });
}

const botaoSomQualquer = (page: Page) => page.getByRole('button', { name: IDIOMAS_TESTE[0]!.c.ui.som, exact: true });

test('destrava no primeiro toque mesmo antes das islands hidratarem', async ({ browser }) => {
  const ctx = await browser.newContext(CELULAR);
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('som', 'ligado'));
  await page.addInitScript(SIMULAR, { estado: 'suspended' } as Simulacao);
  // Sem os componentes React: só o script da página pode destravar.
  await page.route(/\/_astro\/(AlternarSom|Konami|AlternarTema|ConquistaSecreta|MenuPrincipal)[^/]*\.js$/, (r) => r.abort());
  await page.goto('/');
  await page.locator('.hero-frase').tap();
  expect(await resumes(page)).toEqual(['click']);
  await ctx.close();
});

test('nenhum ouvinte de som em pointerdown/touchstart (não contam como gesto no Chrome Android)', async ({ browser }) => {
  const { ctx, page } = await abrirSom(browser, { opcoes: CELULAR });
  const tipos = await ler<string[]>(page, '__ouvintes');
  expect(tipos).toContain('click');
  expect(tipos.filter((t) => t === 'pointerdown' || t === 'touchstart')).toEqual([]);
  await ctx.close();
});

test('audioSession "playback" só depois de ligar o som ou apertar "Ouvir"', async ({ browser }) => {
  const c = IDIOMAS_TESTE[0]!.c;
  const { ctx, page } = await abrirSom(browser, { sim: { sessao: true } });
  await page.locator('.hero-frase').click();
  for (const k of KONAMI) await page.keyboard.press(k); // som desligado: abre a caixa sem tocar
  expect(await tipoSessao(page)).toBe('auto');
  await page.getByRole('button', { name: c.ui.konamiOuvir }).click();
  expect(await tipoSessao(page)).toBe('playback');
  await ctx.close();

  const outro = await abrirSom(browser, { sim: { sessao: true } });
  await outro.page.locator('.hero-frase').click();
  expect(await tipoSessao(outro.page)).toBe('auto');
  await botaoSomQualquer(outro.page).click(); // liga o som
  expect(await tipoSessao(outro.page)).toBe('playback');
  await outro.ctx.close();
});
