// Rodada 10: personagem em sprite sheet, barra de status, raridade do inventário, taverneiro, CONTINUE?,
// cursor 8-bit e o "C"/"G" redesenhados da fonte pixel.
import { devices, expect, test, type Page } from '@playwright/test';
import { abrir, IDIOMAS_TESTE } from './util';

for (const { codigo, caminho, c } of IDIOMAS_TESTE) {
  test(`barra de status depois da classe, sem "Classe" (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const selos = page.locator('.hero-classe + dl.selos > .selo');
    await expect(selos).toHaveCount(c.hero.selos.length);
    for (const [i, selo] of c.hero.selos.entries()) {
      await expect(selos.nth(i).locator('dt')).toHaveText(selo.rotulo);
      await expect(selos.nth(i).locator('dd')).toHaveText(selo.valor);
    }
    expect(c.hero.selos.map((s) => s.rotulo)).not.toContain(codigo === 'pt' ? 'Classe' : 'Class');
    // "Aberto a missões": ícone + texto (nunca só cor).
    const aberto = page.locator('.selo-aberto');
    await expect(aberto.locator('.selo-icone')).toBeVisible();
    await expect(aberto.locator('dd')).toHaveText(c.hero.selos.find((s) => s.aberto)!.valor);
  });

  test(`inventário: raridade escrita em cada slot e legenda, sem "Comum" (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const itens = c.inventario.flatMap((g) => g.itens);
    const slots = page.locator('.slot');
    await expect(slots).toHaveCount(itens.length);
    const lidos = await slots.evaluateAll((els) =>
      els.map((el) => ({ nome: el.querySelector('.slot-nome')!.textContent, raridade: el.querySelector('.slot-raridade')!.textContent })),
    );
    expect(lidos).toEqual(itens.map((i) => ({ nome: i.nome, raridade: c.ui.raridade.nomes[i.raridade] })));
    await expect(page.locator('.legenda-raridade li')).toHaveCount(3);
    await expect(page.locator('section:has(#inventario)')).not.toContainText(codigo === 'pt' ? 'Comum' : 'Common');
    // A cor da borda acompanha a raridade (e o nome escrito garante que não é só cor).
    const bordas = await page.evaluate(() =>
      ['lendario', 'epico', 'raro'].map((r) => getComputedStyle(document.querySelector(`.slot.raridade-${r}`)!).borderTopColor),
    );
    expect(new Set(bordas).size).toBe(3);
  });

  test(`CONTINUE? antes do rodapé leva à Taverna e ao início (${codigo})`, async ({ page }) => {
    await abrir(page, 1440, 'escuro', caminho);
    const secao = page.locator('main > section.continuar');
    await expect(secao.getByRole('heading', { level: 2 })).toHaveText(c.continuar.titulo);
    await expect(secao).toContainText(c.continuar.texto);
    await expect(secao.getByRole('link', { name: c.continuar.sim })).toHaveAttribute('href', '#taverna');
    await expect(secao.getByRole('link', { name: c.continuar.voltar })).toHaveAttribute('href', '#inicio');
    // É a última seção do conteúdo, logo antes do rodapé.
    expect(await page.evaluate(() => document.querySelector('main')!.lastElementChild!.className)).toBe('continuar');
  });
}

test('mesma raridade em PT e EN (a classificação é uma só)', () => {
  const [pt, en] = IDIOMAS_TESTE.map(({ c }) => c.inventario.map((g) => g.itens.map((i) => i.raridade)));
  expect(en).toEqual(pt);
});

// ---------------- Taverneiro ----------------
test('taverneiro: fala inteira no HTML e digitada só quando a Taverna aparece', async ({ page }) => {
  const { c } = IDIOMAS_TESTE[0]!;
  await abrir(page, 1440, 'escuro');
  const fala = page.locator('[data-npc-fala]');
  await expect(fala.locator('.sr-only')).toHaveText(c.taverna.fala);
  await expect(fala).toHaveAttribute('data-estado', 'espera');
  await expect(fala.locator('.letra').first()).toHaveCSS('opacity', '0');
  await page.locator('#taverna').scrollIntoViewIfNeeded();
  await expect(fala).toHaveAttribute('data-estado', 'digitando');
  await expect(fala).toHaveAttribute('data-estado', 'fim', { timeout: 5000 });
  await expect(fala.locator('.letra').last()).toHaveCSS('opacity', '1');
  await expect(fala.locator('.npc-seta')).toBeVisible();
});

test('taverneiro: clique ou Enter pula a digitação', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  const fala = page.locator('[data-npc-fala]');
  await page.locator('#taverna').scrollIntoViewIfNeeded();
  await expect(fala).toHaveAttribute('data-estado', 'digitando');
  await page.locator('.npc-fala2').click();
  await expect(fala).toHaveAttribute('data-estado', 'fim');
  await expect(fala.locator('.letra').last()).toHaveCSS('opacity', '1');

  await page.reload();
  await page.locator('#taverna').scrollIntoViewIfNeeded();
  await expect(fala).toHaveAttribute('data-estado', 'digitando');
  await page.locator('.npc-opcoes a').first().focus();
  await page.keyboard.down('Enter'); // keydown basta; não seguimos o mailto
  await expect(fala).toHaveAttribute('data-estado', 'fim');
});

test('taverneiro: com movimento reduzido a fala aparece direto', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrir(page, 1440, 'escuro');
  const fala = page.locator('[data-npc-fala]');
  await expect(fala).toHaveAttribute('data-estado', 'fim');
  await expect(fala.locator('.letra').first()).toHaveCSS('opacity', '1');
});

test('taverneiro: retrato é uma imagem só, com texto alternativo; opções são os contatos', async ({ page }) => {
  const { c } = IDIOMAS_TESTE[0]!;
  await abrir(page, 1440, 'escuro');
  const caixa = page.locator('[data-npc]');
  await expect(caixa.getByRole('img')).toHaveCount(1);
  await expect(caixa.getByRole('img')).toHaveAccessibleName(c.taverna.retratoAlt);
  const opcoes = caixa.locator('.npc-opcoes a');
  await expect(opcoes).toHaveCount(4);
  await expect(opcoes.nth(0)).toHaveAttribute('href', `mailto:${c.perfil.email}`);
  await expect(opcoes.nth(1)).toHaveAttribute('href', c.perfil.linkedin);
  await expect(opcoes.nth(2)).toHaveAttribute('href', c.perfil.github);
  await expect(opcoes.nth(3)).toHaveAttribute('download', c.perfil.curriculoArquivo);
});

// ---------------- Personagem ----------------
const animacaoDoSprite = (page: Page) =>
  page.locator('.hero-avatar .avatar-sprite').evaluate((el) => getComputedStyle(el).animationName);

test('personagem: clique toca o acorde (3→4→3→1) e volta ao ocioso', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  await page.waitForSelector('astro-island[component-url*="Konami"]:not([ssr])', { state: 'attached' });
  await page.locator('[data-segredo]').click();
  expect(await animacaoDoSprite(page)).toBe('avatar-acorde');
  await expect.poll(() => animacaoDoSprite(page)).toBe('avatar-ocioso');
});

test('personagem: conquista mostra o quadro da comemoração', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  await page.waitForSelector('astro-island[component-url*="Konami"]:not([ssr])', { state: 'attached' });
  await page.keyboard.press('Escape');
  for (const tecla of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
    await page.keyboard.press(tecla);
  }
  await expect(page.locator('dialog.konami')).toBeVisible();
  expect(await animacaoDoSprite(page)).toBe('avatar-conquista');
});

test('logo do topo usa a cabeça do mesmo sprite sheet', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  const cabeca = page.locator('.marca .marca-cabeca');
  await expect(cabeca).toHaveAttribute('aria-hidden', 'true');
  expect(await cabeca.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('/avatar.png');
  expect(await cabeca.evaluate((el) => [el.clientWidth, el.clientHeight])).toEqual([40, 40]);
});

// ---------------- Cursor ----------------
const cursorDe = (page: Page, seletor: string) =>
  page.locator(seletor).first().evaluate((el) => getComputedStyle(el).cursor);

test('cursor 8-bit: seta na página, manopla em links e botões, cursor de texto em textos e campos', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  expect(await cursorDe(page, 'html')).toContain('/cursor/seta.png');
  expect(await cursorDe(page, '.hero-comandos a')).toContain('/cursor/mao.png');
  expect(await cursorDe(page, '.cabecalho button')).toContain('/cursor/mao.png');
  expect(await cursorDe(page, 'footer summary')).toContain('/cursor/mao.png');
  expect(await cursorDe(page, '.hero-frase')).toBe('text');
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<input id="campo-teste" aria-label="teste"><textarea id="area-teste" aria-label="teste"></textarea>'));
  expect(await cursorDe(page, '#campo-teste')).toBe('text');
  expect(await cursorDe(page, '#area-teste')).toBe('text');
  // Versão retina via image-set e cursor do sistema como reserva.
  const html = await cursorDe(page, 'html');
  expect(html).toContain('/cursor/seta-2x.png');
  expect(html).toMatch(/auto$/);
  expect(await cursorDe(page, '.hero-comandos a')).toMatch(/pointer$/);
});

test('cursor 8-bit: o hotspot é a ponta do desenho', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  for (const [seletor, arquivo] of [['html', 'seta'], ['.hero-comandos a', 'mao']] as const) {
    const valor = await cursorDe(page, seletor);
    const [, x, y] = valor.match(/\)\s+(\d+)\s+(\d+),/) ?? [];
    // Ponta = primeiro pixel opaco de cima para baixo (e, nessa linha, o mais à esquerda) do PNG de 32 px.
    const ponta = await page.evaluate(async (url) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height;
      const ctx = cv.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, img.width, img.height);
      for (let py = 0; py < img.height; py++) for (let px = 0; px < img.width; px++) if (data[(py * img.width + px) * 4 + 3]) return [px, py, img.width];
      return null;
    }, `/cursor/${arquivo}.png`);
    expect(ponta, arquivo).not.toBeNull();
    const [px, py, largura] = ponta!;
    expect(largura).toBe(32);
    // O hotspot cai dentro do bloco de 2×2 px do pixel da ponta.
    expect(Math.abs(Number(x) - px), `${arquivo} x`).toBeLessThanOrEqual(1);
    expect(Math.abs(Number(y) - py), `${arquivo} y`).toBeLessThanOrEqual(1);
  }
});

test('cursor do sistema: botão no topo, lembrado no navegador', async ({ page }) => {
  const { c } = IDIOMAS_TESTE[0]!;
  await abrir(page, 1440, 'escuro');
  await page.waitForSelector('astro-island[component-url*="AlternarCursor"]:not([ssr])', { state: 'attached' });
  const botao = page.getByRole('button', { name: c.ui.cursorSistema });
  await expect(botao).toBeVisible();
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await page.mouse.click(...(await centro(page, botao)));
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  expect(await cursorDe(page, 'html')).toBe('auto');
  expect(await cursorDe(page, '.hero-comandos a')).toBe('pointer');
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.cursor)).toBe('sistema');
  expect(await cursorDe(page, 'html')).toBe('auto');
  await page.waitForSelector('astro-island[component-url*="AlternarCursor"]:not([ssr])', { state: 'attached' });
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
});

async function centro(page: Page, loc: ReturnType<Page['locator']>): Promise<[number, number]> {
  const r = (await loc.boundingBox())!;
  return [r.x + r.width / 2, r.y + r.height / 2];
}

test('cursor: alto contraste usa o cursor do sistema e esconde o botão', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await abrir(page, 1440, 'escuro');
  expect(await cursorDe(page, 'html')).toBe('auto');
  await expect(page.locator('.alternar-cursor')).toBeHidden();
});

// Pixel 7 sem defaultBrowserType (que forçaria outro worker dentro do describe): continua no Chromium.
const { defaultBrowserType: _navegador, ...pixel7 } = devices['Pixel 7'];
test.describe('no celular', () => {
  test.use(pixel7);
  test('cursor: nada muda com toque (sem cursor próprio e sem botão)', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
    expect(await cursorDe(page, 'html')).toBe('auto');
    expect(await cursorDe(page, '.hero-comandos a')).toBe('pointer');
    await expect(page.locator('.alternar-cursor')).toBeHidden();
  });
});

// ---------------- Fonte pixel: "C", "G" e "c" ----------------
// Desenha o glifo grande num canvas com a fonte do site e procura pixels na faixa da direita onde a letra
// precisa estar ABERTA. Na Pixelify original as faixas têm traço (o C parecia "0", o G "6" e o c "o").
test('fonte pixel: o "C", o "G" e o "c" do site são abertos à direita', async ({ page }) => {
  await abrir(page, 1440, 'escuro');
  const resultado = await page.evaluate(async () => {
    const familia = getComputedStyle(document.querySelector('.hero-nome')!).fontFamily;
    // Cada peso é uma face própria: carrega todas antes de desenhar (senão o canvas cai na Pixelify original).
    for (const peso of [500, 600, 700]) await document.fonts.load(`${peso} 200px ${familia}`, 'CGc');
    const tintaNaFaixa = (letra: string, peso: number, de: number, ate: number) => {
      const cv = document.createElement('canvas');
      cv.width = 300;
      cv.height = 300;
      const ctx = cv.getContext('2d')!;
      ctx.font = `${peso} 200px ${familia}`;
      ctx.fillText(letra, 20, 250);
      const { data } = ctx.getImageData(0, 0, 300, 300);
      let [x0, y0, x1, y1] = [300, 300, 0, 0];
      for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) if (data[(y * 300 + x) * 4 + 3]) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
      const altura = y1 - y0;
      let tinta = 0;
      // Faixa: as 3 colunas mais à direita, entre "de" e "ate" da altura (medida de baixo para cima).
      for (let y = Math.round(y1 - altura * ate); y <= Math.round(y1 - altura * de); y++) for (let x = x1 - 2; x <= x1; x++) if (data[(y * 300 + x) * 4 + 3]) tinta++;
      return tinta;
    };
    const r: Record<string, number> = {};
    for (const peso of [500, 600, 700]) {
      r[`C${peso}`] = tintaNaFaixa('C', peso, 0.36, 0.64);
      r[`G${peso}`] = tintaNaFaixa('G', peso, 0.6, 0.65);
      r[`c${peso}`] = tintaNaFaixa('c', peso, 0.3, 0.7);
    }
    return r;
  });
  expect(resultado).toEqual(Object.fromEntries(Object.keys(resultado).map((k) => [k, 0])));
  expect(Object.keys(resultado)).toHaveLength(9);
});

// No site de verdade: as palavras com "C", "G" e "c" em fonte pixel saem com os glifos novos
// (o Chrome informa, por elemento, quais fontes desenharam o texto).
for (const [largura, rotulo] of [[1440, 'desktop'], [390, 'celular']] as const) {
  test(`fonte pixel: "Ficha", "Stack", "currículo", "Conquistas" usam os glifos novos (${rotulo})`, async ({ page }) => {
    await abrir(page, largura, 'escuro');
    if (largura === 390) {
      await page.waitForSelector('astro-island[component-url*="MenuPrincipal"]:not([ssr])', { state: 'attached' });
      await page.locator('.menu-botao').first().click();
    }
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const raiz = (await cdp.send('DOM.getDocument', { depth: -1 })).root.nodeId;
    const fontes = async (seletor: string) => {
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: raiz, selector: seletor });
      expect(nodeId, seletor).toBeTruthy();
      return (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.map((f) => f.familyName);
    };
    await page.evaluate(() => {
      // Marca os elementos pelo texto (os seletores ficam estáveis mesmo se a ordem do menu mudar).
      const marcar = (texto: string, nome: string) => {
        const el = [...document.querySelectorAll<HTMLElement>('.menu-link, .hero-classe .letra, .comando span, .ficha h3, .ficha h4, h3')]
          .find((e) => e.offsetParent !== null && e.textContent?.trim().startsWith(texto));
        el?.setAttribute('data-teste-fonte', nome);
      };
      marcar('Ficha', 'ficha');
      marcar('Baixar currículo', 'curriculo');
      marcar('Conquistas', 'conquistas');
      const letrasStack = [...document.querySelectorAll('.hero-classe .digitando')][0];
      letrasStack?.setAttribute('data-teste-fonte', 'stack');
    });
    for (const nome of ['ficha', 'stack', 'curriculo', 'conquistas']) {
      expect(await fontes(`[data-teste-fonte="${nome}"]`), nome).toContain('b4el Pixel CG');
    }
  });
}
