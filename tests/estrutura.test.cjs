/**
 * Testes automatizados - Estrutura do HTML e do CSS
 * Executa com Node puro, sem dependências: npm run test:estrutura
 */
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('index.html referencia o arquivo style.css', () => {
  assert.match(html, /<link[^>]+rel=["']stylesheet["'][^>]+href=["']style\.css["']/);
});

test('index.html possui título da página (title)', () => {
  assert.match(html, /<title>[^<]+<\/title>/);
});

test('existe a div container com exatamente 6 blocos dentro dela', () => {
  const containerMatch = html.match(/<div class="container">([\s\S]*?)<\/main>/);
  assert.ok(containerMatch, 'div.container não encontrada no HTML');
  const blocos = (containerMatch[1].match(/class="bloco/g) || []).length;
  assert.strictEqual(blocos, 6, 'devem existir exatamente 6 blocos na div container');
});

test('nenhum bloco aparece fora da div container', () => {
  const antesDoMain = html.split('<main>')[0] || '';
  assert.strictEqual((antesDoMain.match(/class="bloco/g) || []).length, 0);
});

test('CSS usa Media Queries (conceito exigido pela atividade)', () => {
  const quantidade = (css.match(/@media/g) || []).length;
  assert.ok(quantidade >= 3, 'style.css deve conter ao menos 3 media queries');
});

test('layout padrão (menor que 480px) é 1 única coluna', () => {
  assert.match(css, /\.container\s*{[^}]*grid-template-columns\s*:\s*repeat\(1,\s*1fr\)/);
});

test('breakpoint 480px define 2 colunas', () => {
  assert.match(css, /@media\s*\(min-width\s*:\s*480px\)\s*{[\s\S]*?repeat\(2,\s*1fr\)/);
});

test('breakpoint 768px define 3 colunas', () => {
  assert.match(css, /@media\s*\(min-width\s*:\s*768px\)\s*{[\s\S]*?repeat\(3,\s*1fr\)/);
});

test('breakpoint 1280px define 6 colunas', () => {
  assert.match(css, /@media\s*\(min-width\s*:\s*1280px\)\s*{[\s\S]*?repeat\(6,\s*1fr\)/);
});

test('media queries estão em ordem crescente de breakpoint (mobile first)', () => {
  const breakpoints = [...css.matchAll(/@media\s*\(min-width\s*:\s*(\d+)px\)/g)]
    .map(m => Number(m[1]));
  assert.deepStrictEqual(breakpoints, [480, 768, 1280]);
});
