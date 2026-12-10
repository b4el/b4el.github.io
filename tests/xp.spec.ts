import { expect, test, type Page } from '@playwright/test';

// A barra de XP acompanha a rolagem: vazia no topo, cheia no fim.
// (Já quebrou uma vez: o minificador fundiu a animação num "animation:" que o Chrome descartava.)
async function larguraXp(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector('.xp-preenchimento')!;
    return el.getBoundingClientRect().width / document.documentElement.clientWidth;
  });
}

async function rolarPara(page: Page, fracao: number) {
  await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), fracao);
  await page.waitForTimeout(150);
}

test('barra de XP acompanha a rolagem da página', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  expect(await larguraXp(page)).toBeLessThan(0.05);
  await rolarPara(page, 0.5);
  const meio = await larguraXp(page);
  expect(meio).toBeGreaterThan(0.4);
  expect(meio).toBeLessThan(0.6);
  await rolarPara(page, 1);
  expect(await larguraXp(page)).toBeGreaterThan(0.95);
});

test('com movimento reduzido, a barra de XP não aparece', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.xp')).toBeHidden();
});
