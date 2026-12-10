import { test } from '@playwright/test';
import { abrir, congelarAnimacoes, IDIOMAS_TESTE, LARGURAS, TEMAS } from './util';

// Prints de página inteira para revisão humana: 3 larguras × 2 temas, salvos em /prints.
for (const { codigo, caminho } of IDIOMAS_TESTE) {
const sufixo = codigo === 'pt' ? '' : `-${codigo}`;
for (const largura of LARGURAS) {
  for (const tema of TEMAS) {
    test(`print ${largura}px tema ${tema}${sufixo}`, async ({ page }) => {
      await abrir(page, largura, tema, caminho);
      await congelarAnimacoes(page);
      await page.screenshot({ path: `prints/${largura}-${tema}${sufixo}.png`, fullPage: true });
      // Primeira dobra (o que o recrutador vê nos primeiros segundos)
      await page.screenshot({ path: `prints/${largura}-${tema}${sufixo}-dobra.png` });
    });
  }
}
}
