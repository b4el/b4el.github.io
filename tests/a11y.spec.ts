import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { abrir, congelarAnimacoes, IDIOMAS_TESTE, TEMAS } from './util';

// Auditoria automática (WCAG 2.x A/AA, inclui contraste) nos dois temas e em 2 larguras.
for (const { codigo, caminho } of IDIOMAS_TESTE) {
for (const tema of TEMAS) {
  for (const largura of [1440, 390]) {
    test(`[${codigo}] axe sem violações — ${tema} ${largura}px`, async ({ page }) => {
      await abrir(page, largura, tema, caminho);
      await congelarAnimacoes(page);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      const resumo = r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
      expect(resumo, resumo.join('\n')).toEqual([]);
    });
  }
}
}
