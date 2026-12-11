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
    for (const arq of [c.meta.ogImagem, '/favicon.svg', c.perfil.curriculo, '/robots.txt', '/sitemap.xml']) {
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
    // Taverna: a opção "Mandar e-mail" e a fala inteira do taverneiro (sem JS não há digitação).
    await expect(page.getByRole('link', { name: c.taverna.opcoes.email })).toHaveAttribute('href', `mailto:${c.perfil.email}`);
    await expect(page.locator('.npc-fala .letra').first()).toHaveCSS('opacity', '1');
    await ctx.close();
  });
}

// Texto copiável dos currículos publicados (o que um recrutador ou um ATS lê ao copiar/colar).
async function textoDoPdf(dados: Buffer): Promise<string> {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await getDocument({ data: new Uint8Array(dados), useSystemFonts: false }).promise;
  let texto = '';
  for (let n = 1; n <= pdf.numPages; n++) {
    const conteudo = await (await pdf.getPage(n)).getTextContent();
    texto += conteudo.items.map((i) => ('str' in i ? i.str : '')).join(' ') + '\n';
  }
  return texto;
}

const CURRICULOS = [
  { codigo: 'pt', arquivo: '/curriculo.pdf', link: 'b4el.github.io' },
  { codigo: 'en', arquivo: '/curriculo-en.pdf', link: 'b4el.github.io/en' },
];

for (const { codigo, arquivo, link } of CURRICULOS) {
  test(`[${codigo}] currículo publicado sem telefone e com o texto copiável certo`, async ({ request }) => {
    const texto = await textoDoPdf(await (await request.get(arquivo)).body());
    expect(texto.length).toBeGreaterThan(500);
    // Nenhum telefone: nem o número conhecido nem qualquer formato +55 / (DD) 9XXXX-XXXX
    expect(texto).not.toMatch(/98405|\+55|\(\d{2}\)\s?9?\d{4}-?\d{4}/);
    expect(texto).toContain('C++');
    expect(texto).toContain('C-pack');
    expect(texto).toContain(link);
  });
}

test('cada versão do site aponta para o currículo no próprio idioma', async ({ page }) => {
  for (const { codigo, arquivo } of CURRICULOS) {
    await page.goto(codigo === 'pt' ? '/' : '/en/');
    const links = page.locator('a[download]');
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    for (const href of await links.evaluateAll((ls) => ls.map((l) => l.getAttribute('href')))) expect(href).toBe(arquivo);
  }
});
