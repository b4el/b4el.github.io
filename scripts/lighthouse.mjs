// Roda o Lighthouse (mobile e desktop) nas duas versões (/ e /en/) do build local servido pelo astro preview.
// Uso: npm run build && npm run lighthouse
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const URL_SITE = 'http://localhost:4321/';
const PAGINAS = [['pt', URL_SITE], ['en', `${URL_SITE}en/`]];

const servidor = spawn('npx astro preview --port 4321', { shell: true, stdio: 'ignore' });
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(URL_SITE)).ok) break;
  } catch {
    /* ainda subindo */
  }
  await new Promise((r) => setTimeout(r, 500));
}

const chrome = await chromeLauncher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox'],
});

mkdirSync('lighthouse', { recursive: true });
const resultados = {};
try {
  for (const [idioma, url] of PAGINAS)
  for (const [formato, config] of [['mobile', undefined], ['desktop', desktopConfig]]) {
    const nome = idioma === 'pt' ? formato : `${formato}-${idioma}`;
    const r = await lighthouse(url, { port: chrome.port, output: 'html', logLevel: 'error' }, config);
    writeFileSync(`lighthouse/${nome}.html`, r.report);
    const c = r.lhr.categories;
    resultados[nome] = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.round(v.score * 100)]));
    const a = r.lhr.audits;
    resultados[nome].metricas = {
      FCP: a['first-contentful-paint'].displayValue,
      LCP: a['largest-contentful-paint'].displayValue,
      TBT: a['total-blocking-time'].displayValue,
      CLS: a['cumulative-layout-shift'].displayValue,
    };
    const falhas = Object.values(a)
      .filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'manual' && x.scoreDisplayMode !== 'notApplicable')
      .map((x) => `${x.id} (${x.score})`);
    resultados[nome].auditoriasAbaixoDe90 = falhas;
  }
} finally {
  chrome.kill();
  // No Windows o servidor roda dentro de um shell: encerra a árvore inteira e espera terminar.
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(servidor.pid), '/T', '/F'], { stdio: 'ignore' });
  else servidor.kill();
}

writeFileSync('lighthouse/notas.json', JSON.stringify(resultados, null, 2));
console.log(JSON.stringify(resultados, null, 2));
const minimo = Math.min(...Object.values(resultados).flatMap((r) => ['performance', 'accessibility', 'best-practices', 'seo'].map((k) => r[k])));
if (minimo < 90) {
  console.error(`Nota mínima ${minimo} < 90`);
  process.exit(1);
}
