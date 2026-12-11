import { expect, test, type Page } from '@playwright/test';
import { abrir, esperarIslands, IDIOMAS_TESTE } from './util';

async function focado(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      texto: (el.getAttribute('aria-label') || el.textContent || '').trim(),
      tag: el.tagName.toLowerCase(),
      outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
    };
  });
}

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  const { ui, secoes, hero, missoes } = c;
  const demo = missoes.outras[0]!.links[0]!.rotulo;

  test(`[${codigo}] primeiro Tab mostra "pular para o conteúdo" e ele leva ao main`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    await page.keyboard.press('Tab');
    const f = await focado(page);
    expect(f?.texto).toBe(ui.pularConteudo);
    await expect(page.locator('.pular-conteudo')).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('conteudo');
  });

  test(`[${codigo}] desktop: Tab percorre todos os interativos na ordem, sempre com foco visível`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    // Espera as islands (som/tema) hidratarem
    await esperarIslands(page, ['AlternarSom', 'AlternarTema']);
    const totalInterativos = await page.evaluate(
      () =>
        [...document.querySelectorAll('a[href], button:not([disabled])')].filter((el) => {
          const r = el.getBoundingClientRect();
          // Conteúdo de <details> fechado (créditos) não recebe foco até abrir.
          return r.width > 0 && r.height > 0 && !el.closest('dialog') && !el.closest('details:not([open])');
        }).length,
    );
    const visitados: string[] = [];
    for (let i = 0; i < totalInterativos + 2; i++) {
      await page.keyboard.press('Tab');
      const f = await focado(page);
      if (!f || f.tag === 'body') break;
      expect(f.outline, `foco visível em "${f.texto}"`).toBe(true);
      visitados.push(f.texto);
    }
    // Ordem esperada dos marcos principais (o seletor de idioma fica entre o menu e o som)
    const indice = (t: string) => visitados.findIndex((v) => v.includes(t));
    expect(indice(ui.pularConteudo)).toBe(0);
    // O menu começa em Missões (o logo leva ao topo) e o Grimório fica entre Inventário e Jornada.
    expect(indice(secoes.missoes.menu)).toBeLessThan(indice(secoes.ficha.menu));
    expect(indice(secoes.inventario.menu)).toBeLessThan(indice(secoes.grimorio.menu));
    expect(indice(secoes.grimorio.menu)).toBeLessThan(indice(secoes.jornada.menu));
    expect(indice('Português')).toBeGreaterThan(indice(secoes.taverna.menu));
    expect(indice('English')).toBeGreaterThan(indice('Português'));
    expect(indice(ui.som)).toBeGreaterThan(indice('English'));
    expect(indice(hero.verMissoes)).toBeGreaterThan(indice(ui.som));
    expect(indice(hero.verMissoes)).toBeLessThan(indice(demo));
    expect(visitados.length).toBeGreaterThanOrEqual(totalInterativos - 1);
  });

  test(`[${codigo}] menu do topo leva à seção de missões pelo teclado`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    await page.getByRole('navigation', { name: ui.menuRotulo }).getByRole('link', { name: secoes.missoes.menu }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#missoes$/);
    await expect(page.locator('#missoes')).toBeInViewport();
  });

  test(`[${codigo}] celular: menu abre com Enter, Esc fecha e devolve o foco ao botão`, async ({ page }) => {
    await abrir(page, 390, 'escuro', caminho);
    await esperarIslands(page, ['MenuPrincipal']);
    const botao = page.getByRole('button', { name: ui.menuAbrir });
    await expect(botao).toBeVisible();
    await botao.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: ui.menuFechar })).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    expect((await focado(page))?.texto).toBe(secoes.missoes.menu);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: ui.menuAbrir })).toBeFocused();
    await expect(page.locator('#menu-lista')).toBeHidden();
  });
}

test('tema alterna pelo teclado e persiste depois de recarregar', async ({ page }) => {
  // Sem addInitScript (ele regravaria o tema a cada reload): parte do tema do sistema = escuro.
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await esperarIslands(page, ['AlternarTema']);
  const botao = page.getByRole('button', { name: 'Mudar para o tema claro' });
  await botao.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
});

test('som começa desligado e alterna com aria-pressed', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await esperarIslands(page, ['AlternarSom']);
  const botao = page.getByRole('button', { name: 'Som de blip' });
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await botao.focus();
  await page.keyboard.press('Space');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
});

test('código Konami abre a conquista secreta; Esc fecha e devolve o foco', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  await esperarIslands(page, ['Konami', 'ConquistaSecreta']);
  await expect(page.getByText('???')).toBeVisible();
  const link = page.getByRole('navigation', { name: 'Seções do site' }).getByRole('link', { name: 'Ficha' });
  await link.focus();
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
    await page.keyboard.press(k);
  }
  const dialogo = page.getByRole('dialog', { name: 'Conquista secreta desbloqueada!' });
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole('button', { name: 'Voltar ao jogo' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(link).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Caçador de easter eggs' })).toBeVisible();
  await expect(page.getByText('Você achou o código secreto desta página.')).toBeVisible();
});
