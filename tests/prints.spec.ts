import { test } from '@playwright/test';
import { abrir, congelarAnimacoes, LARGURAS, TEMAS } from './util';

// Prints de página inteira para revisão humana: 3 larguras × 2 temas, salvos em /prints.
for (const largura of LARGURAS) {
  for (const tema of TEMAS) {
    test(`print ${largura}px tema ${tema}`, async ({ page }) => {
      await abrir(page, largura, tema);
      await congelarAnimacoes(page);
      await page.screenshot({ path: `prints/${largura}-${tema}.png`, fullPage: true });
      // Primeira dobra (o que o recrutador vê nos primeiros segundos)
      await page.screenshot({ path: `prints/${largura}-${tema}-dobra.png` });
    });
  }
}
