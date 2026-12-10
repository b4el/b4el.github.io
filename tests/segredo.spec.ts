import AxeBuilder from '@axe-core/playwright';
import { devices, expect, test, type Browser, type Page } from '@playwright/test';
import { esperarIslands, IDIOMAS_TESTE } from './util';

// Conquista secreta: 5 toques no personagem (celular), Konami (teclado), dica por tipo de interação e som.

const { defaultBrowserType: _ignorado, ...CELULAR } = devices['Pixel 7'];
const DESKTOP = { viewport: { width: 1440, height: 900 } };

/** Conta as notas tocadas pelo Web Audio (o teste não ouve: conta os osciladores iniciados). */
const CONTAR_NOTAS = () => {
  const w = window as unknown as { __notas: number };
  w.__notas = 0;
  const original = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (...args: Parameters<OscillatorNode['start']>) {
    w.__notas++;
    return original.apply(this, args);
  };
};
const notas = (page: Page) => page.evaluate(() => (window as unknown as { __notas: number }).__notas);

async function abrirEm(browser: Browser, opcoes: object, caminho: string, som: 'ligado' | 'desligado' = 'desligado') {
  const ctx = await browser.newContext(opcoes);
  const page = await ctx.newPage();
  await page.addInitScript((s) => localStorage.setItem('som', s), som);
  await page.addInitScript(CONTAR_NOTAS);
  await page.goto(caminho);
  await esperarIslands(page, ['Konami', 'ConquistaSecreta']);
  return { ctx, page };
}

async function tocarAvatar(page: Page, vezes: number) {
  for (let i = 0; i < vezes; i++) await page.locator('[data-segredo]').tap();
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

test('a emulação de celular liga mesmo pointer: coarse e hover: none (garante que os testes de toque valem)', async ({ browser }) => {
  const ctx = await browser.newContext(CELULAR);
  const page = await ctx.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(hover: none) and (pointer: coarse)').matches)).toBe(true);
  await ctx.close();
});

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  const dialogo = (page: Page) => page.getByRole('dialog', { name: c.ui.konamiTitulo });

  for (const js of [true, false]) {
    test(`[${codigo}] dica certa por tipo de interação${js ? '' : ' (sem JS: já vem certa no HTML)'}`, async ({ browser }) => {
      for (const [opcoes, certa, errada] of [
        [DESKTOP, c.ui.dica.teclado, c.ui.dica.toque],
        [CELULAR, c.ui.dica.toque, c.ui.dica.teclado],
      ] as const) {
        const ctx = await browser.newContext({ ...opcoes, javaScriptEnabled: js });
        const page = await ctx.newPage();
        await page.goto(caminho);
        await expect(page.getByText(certa)).toBeVisible();
        await expect(page.getByText(errada)).toBeHidden();
        // A escondida também some para leitores de tela (display: none)
        const snapshot = await page.locator('footer').ariaSnapshot();
        expect(snapshot).toContain(certa);
        expect(snapshot).not.toContain(errada);
        await ctx.close();
      }
    });
  }

  test(`[${codigo}] celular: 5 toques no personagem desbloqueiam a conquista e a medalha`, async ({ browser }) => {
    const { ctx, page } = await abrirEm(browser, CELULAR, caminho);
    await expect(page.getByText(c.ui.secretaBloqueada)).toBeVisible();
    await tocarAvatar(page, 5);
    await expect(dialogo(page)).toBeVisible();
    await page.getByRole('button', { name: c.ui.konamiFechar }).tap();
    await expect(dialogo(page)).toBeHidden();
    await expect(page.getByRole('heading', { name: c.ficha.conquistaSecreta.titulo })).toBeVisible();
    await ctx.close();
  });
}

test('celular: 4 toques não desbloqueiam', async ({ browser }) => {
  const { ctx, page } = await abrirEm(browser, CELULAR, '/');
  await tocarAvatar(page, 4);
  await page.waitForTimeout(300);
  await expect(page.locator('dialog.konami')).not.toHaveAttribute('open');
  await ctx.close();
});

test('celular: os 5 toques precisam caber em ~3 s (4 toques, pausa, mais 1 não desbloqueia)', async ({ browser }) => {
  const { ctx, page } = await abrirEm(browser, CELULAR, '/');
  await tocarAvatar(page, 4);
  await page.waitForTimeout(3100);
  await tocarAvatar(page, 1);
  await page.waitForTimeout(300);
  await expect(page.locator('dialog.konami')).not.toHaveAttribute('open');
  // A contagem recomeçou: mais 4 toques rápidos (5 dentro da janela) desbloqueiam
  await tocarAvatar(page, 4);
  await expect(page.locator('dialog.konami')).toHaveAttribute('open');
  await ctx.close();
});

test('o avatar continua sendo só uma imagem para leitores de tela (sem botão, sem tabindex)', async ({ page }) => {
  await page.goto('/');
  const avatar = page.locator('[data-segredo]');
  await expect(avatar).not.toHaveAttribute('role');
  await expect(avatar).not.toHaveAttribute('tabindex');
  await expect(avatar.getByRole('img')).toHaveCount(1);
  expect(await page.getByRole('button').filter({ has: avatar }).count()).toBe(0);
});

test('o código Konami também funciona no celular (teclado conectado)', async ({ browser }) => {
  const { ctx, page } = await abrirEm(browser, CELULAR, '/');
  await page.locator('body').click({ position: { x: 5, y: 300 } });
  for (const k of KONAMI) await page.keyboard.press(k);
  await expect(page.locator('dialog.konami')).toHaveAttribute('open');
  await ctx.close();
});

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`[${codigo}] som desligado: não toca; botão de ouvir aparece, funciona pelo teclado e o foco volta`, async ({ browser }) => {
    const { ctx, page } = await abrirEm(browser, DESKTOP, caminho, 'desligado');
    const link = page.getByRole('navigation', { name: c.ui.menuRotulo }).getByRole('link', { name: c.secoes.ficha.menu });
    await link.focus();
    for (const k of KONAMI) await page.keyboard.press(k);
    const caixa = page.getByRole('dialog', { name: c.ui.konamiTitulo });
    await expect(caixa).toBeVisible();
    expect(await notas(page)).toBe(0);
    // Foco inicial na ação principal; o botão de ouvir vem antes dele na ordem do Tab
    await expect(caixa.getByRole('button', { name: c.ui.konamiFechar })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    const ouvir = caixa.getByRole('button', { name: c.ui.konamiOuvir });
    await expect(ouvir).toBeFocused();
    const foco = await ouvir.evaluate((el) => getComputedStyle(el).outlineStyle !== 'none');
    expect(foco, 'foco visível no botão de ouvir').toBe(true);
    await page.keyboard.press('Enter');
    await expect.poll(() => notas(page)).toBeGreaterThan(0);
    // Ouvir não liga o som do site
    expect(await page.evaluate(() => localStorage.getItem('som'))).toBe('desligado');
    await page.keyboard.press('Escape');
    await expect(caixa).toBeHidden();
    await expect(link).toBeFocused();
    await ctx.close();
  });

  test(`[${codigo}] som ligado: toca ao desbloquear e o botão de ouvir não aparece`, async ({ browser }) => {
    const { ctx, page } = await abrirEm(browser, CELULAR, caminho, 'ligado');
    await tocarAvatar(page, 5);
    const caixa = page.getByRole('dialog', { name: c.ui.konamiTitulo });
    await expect(caixa).toBeVisible();
    await expect.poll(() => notas(page)).toBeGreaterThan(0);
    await expect(caixa.getByRole('button', { name: c.ui.konamiOuvir })).toHaveCount(0);
    await ctx.close();
  });

  test(`[${codigo}] axe sem violações com a caixa da conquista aberta`, async ({ browser }) => {
    const { ctx, page } = await abrirEm(browser, CELULAR, caminho, 'desligado');
    await tocarAvatar(page, 5);
    await expect(page.getByRole('dialog', { name: c.ui.konamiTitulo })).toBeVisible();
    await page.waitForTimeout(300); // fim da animação de abertura
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    const resumo = r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
    expect(resumo, resumo.join('\n')).toEqual([]);
    await ctx.close();
  });
}
