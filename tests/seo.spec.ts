import { expect, test } from '@playwright/test';
import { IDIOMAS_TESTE } from './util';

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`[${codigo}] metadados de SEO e compartilhamento`, async ({ page, request }) => {
    await page.goto(caminho);
    await expect(page).toHaveTitle(c.meta.titulo);
    await expect(page.locator('html')).toHaveAttribute('lang', c.meta.lang);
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
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', c.meta.descricao);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', c.meta.ogLocale);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `https://b4el.github.io${c.meta.ogImagem}`);
    expect(await page.locator('h1').count()).toBe(1);
    for (const arq of [c.meta.ogImagem, '/favicon.svg', '/curriculo.pdf', '/robots.txt', '/sitemap.xml']) {
      expect((await request.get(arq)).status(), arq).toBe(200);
    }
  });

  test(`[${codigo}] sem JS, o conteúdo principal aparece no HTML`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(caminho);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gabriel Leandro da Rosa');
    await expect(page.getByRole('heading', { name: 'Omnichat', exact: true })).toBeVisible();
    await expect(page.getByText(c.missoes.principal.subtitulo)).toBeVisible();
    await expect(page.getByRole('link', { name: /gleandro764@gmail.com/ })).toBeVisible();
    await ctx.close();
  });
}

test('o PDF do currículo publicado não contém telefone', async ({ request }) => {
  const pdf = await (await request.get('/curriculo.pdf')).body();
  expect(pdf.includes(Buffer.from('98405'))).toBe(false);
});
