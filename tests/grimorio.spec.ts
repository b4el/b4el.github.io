// Rodada 12: seção Grimório (como eu trabalho com IA), itens novos no inventário, menu sem "Início"
// e alternância do fundo quadriculado.
import { expect, test } from '@playwright/test';
import { abrir, IDIOMAS_TESTE } from './util';

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`grimório: trilha de 6 passos em ordem, com ícone, número, título e texto (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const secao = page.locator('section:has(> .container-site #grimorio)');
    await expect(secao.getByRole('heading', { level: 2 })).toContainText(c.secoes.grimorio.rpg);
    await expect(secao.getByRole('heading', { level: 2 })).toContainText(c.secoes.grimorio.comum);
    // Frase de honestidade: quem decide e revisa é o Gabriel.
    await expect(secao.locator('.grimorio-intro')).toHaveText(c.grimorio.intro);
    const passos = secao.locator('ol.trilha > li.passo');
    await expect(passos).toHaveCount(6);
    for (const [i, p] of c.grimorio.passos.entries()) {
      const passo = passos.nth(i);
      await expect(passo.locator('.passo-num')).toHaveText(String(i + 1));
      await expect(passo.locator('.passo-marcador svg')).toBeVisible();
      await expect(passo.locator('.passo-marcador')).toHaveAttribute('aria-hidden', 'true');
      await expect(passo.getByRole('heading', { level: 3 })).toHaveText(p.titulo);
      await expect(passo.locator('.passo-texto')).toHaveText(p.texto);
    }
  });

  test(`grimório: sem números sobre este portfólio nem "100% IA" (${codigo})`, async () => {
    const tudo = [c.grimorio.intro, ...c.grimorio.passos.flatMap((p) => [p.titulo, p.texto])].join(' ');
    expect(tudo).not.toMatch(/\d/);
    expect(tudo).not.toMatch(/100\s*%/);
  });

  test(`grimório entre Inventário e Jornada; grade alterna: Grimório e Taverna sim, Jornada não (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const ordem = await page.evaluate(() =>
      [...document.querySelectorAll('main section[aria-labelledby]')].map((s) => s.getAttribute('aria-labelledby')),
    );
    const i = ordem.indexOf('grimorio');
    expect(ordem[i - 1]).toBe('inventario');
    expect(ordem[i + 1]).toBe('jornada');
    const grade = await page.evaluate(() =>
      Object.fromEntries(
        ['ficha', 'inventario', 'grimorio', 'jornada', 'taverna'].map((id) => [
          id,
          document.querySelector(`section[aria-labelledby="${id}"]`)!.classList.contains('secao-alternada'),
        ]),
      ),
    );
    expect(grade).toEqual({ ficha: true, inventario: false, grimorio: true, jornada: false, taverna: true });
  });

  test(`menu: sem "Início", com o Grimório antes da Jornada, e leva à seção pelo teclado (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const nav = page.getByRole('navigation', { name: c.ui.menuRotulo });
    const hrefs = await nav.locator('.menu-link').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    expect(hrefs).toEqual(['#missoes', '#ficha', '#inventario', '#grimorio', '#jornada', '#taverna']);
    // O logo continua levando ao topo.
    await expect(page.locator('a.marca')).toHaveAttribute('href', '#inicio');
    await nav.getByRole('link', { name: c.secoes.grimorio.menu }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#grimorio$/);
    await expect(page.locator('#grimorio')).toBeInViewport();
  });

  for (const largura of [1280, 1440]) {
    test(`menu do topo numa linha só em ${largura} (${codigo})`, async ({ page }) => {
      await abrir(page, largura, 'escuro', caminho);
      const topos = await page
        .locator('header .menu-link')
        .evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().top)))]);
      expect(topos).toHaveLength(1);
    });
  }

  test(`inventário: Codex, Orca, Hermes Agent e Obsidian em "IA e automação" com a raridade combinada (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const esperado = { Codex: 'raro', Orca: 'epico', 'Hermes Agent': 'raro', Obsidian: 'epico' } as const;
    const grupoIa = c.inventario[5]!;
    for (const [nome, raridade] of Object.entries(esperado)) {
      expect(grupoIa.itens.find((i) => i.nome === nome)?.raridade, nome).toBe(raridade);
      const slot = page.locator('.slot', { has: page.locator('.slot-nome', { hasText: new RegExp(`^${nome}$`) }) });
      await expect(slot).toHaveClass(new RegExp(`raridade-${raridade}`));
      await expect(slot.locator('.slot-raridade')).toHaveText(c.ui.raridade.nomes[raridade]);
    }
  });
}

test('a raridade dos itens novos é a mesma nas duas línguas', () => {
  const novos = ['Codex', 'Orca', 'Hermes Agent', 'Obsidian'];
  const [pt, en] = IDIOMAS_TESTE.map(({ c }) =>
    c.inventario[5]!.itens.filter((i) => novos.includes(i.nome)).map((i) => [i.nome, i.raridade]),
  );
  expect(pt).toHaveLength(4);
  expect(en).toEqual(pt);
});
