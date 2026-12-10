import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Nenhum marcador "TODO" pode chegar ao site publicado (eles só aparecem no npm run dev).
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

test('build de produção (dist/) não contém "TODO" em HTML, JS ou CSS', () => {
  const comTodo = arquivos('dist')
    .filter((f) => /\.(html|js|css|xml|txt)$/.test(f))
    .filter((f) => readFileSync(f, 'utf8').includes('TODO'));
  expect(comTodo, `arquivos com "TODO": ${comTodo.join(', ')}`).toEqual([]);
});

test('página servida não mostra "TODO" nem blocos pendentes', async ({ page }) => {
  await page.goto('/');
  expect(await page.content()).not.toContain('TODO');
  await expect(page.locator('.todo')).toHaveCount(0);
});
