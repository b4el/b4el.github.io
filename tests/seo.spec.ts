import { expect, test } from '@playwright/test';

test('metadados de SEO e compartilhamento', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Gabriel Leandro da Rosa/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  for (const sel of [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:image"]',
    'meta[name="twitter:card"]',
    'link[rel="canonical"]',
    'link[rel="icon"][type="image/svg+xml"]',
  ]) {
    await expect(page.locator(sel), sel).toHaveCount(1);
  }
  expect(await page.locator('h1').count()).toBe(1);
  for (const arq of ['/og-image.png', '/favicon.svg', '/curriculo.pdf', '/robots.txt']) {
    expect((await request.get(arq)).status(), arq).toBe(200);
  }
});

test('sem JS, o conteúdo principal aparece no HTML', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gabriel Leandro da Rosa');
  await expect(page.getByRole('heading', { name: 'Omnichat', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /gleandro764@gmail.com/ })).toBeVisible();
  await ctx.close();
});

test('o PDF do currículo publicado não contém telefone', async ({ request }) => {
  const pdf = await (await request.get('/curriculo.pdf')).body();
  expect(pdf.includes(Buffer.from('98405'))).toBe(false);
});
