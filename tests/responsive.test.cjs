/**
 * Testes automatizados - Responsividade real no navegador (Chromium via Playwright)
 * Executa: npm run test:browser
 * Requisitos: npm install && npx playwright install chromium
 *
 * Valida, para cada breakpoint da atividade:
 *  - quantidade de colunas resolvida pelo grid
 *  - quantidade de linhas ocupadas pelos 6 blocos
 *  - ausência de overflow horizontal
 *  - captura de screenshot em tests/screenshots/
 */
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch (erro) {
  console.error(
    '\n[AVISO] Playwright não instalado. Rode: ' +
    'npm install && npx playwright install chromium\n');
  process.exit(1);
}

const paginapath = path.join(__dirname, '..', 'index.html');
const dirScreenshots = path.join(__dirname, 'screenshots');
fs.mkdirSync(dirScreenshots, { recursive: true });

// Larguras de teste escolhidas dentro de cada faixa de breakpoint
const cenarios = [
  { largura: 400,  colunas: 1, faixa: 'menor que 480px' },
  { largura: 500,  colunas: 2, faixa: '>= 480px' },
  { largura: 800,  colunas: 3, faixa: '>= 768px' },
  { largura: 1300, colunas: 6, faixa: '>= 1280px' },
];

test('página responde aos breakpoints da atividade', async (t) => {
  const browser = await chromium.launch();
  try {
    for (const cenario of cenarios) {
      await t.test(
        `${cenario.largura}px (${cenario.faixa}) -> ${cenario.colunas} coluna(s)`,
        async () => {
          const page = await browser.newPage({
            viewport: { width: cenario.largura, height: 800 },
          });

          const errosConsole = [];
          page.on('console', (msg) => {
            if (msg.type() === 'error') errosConsole.push(msg.text());
          });
          page.on('pageerror', (err) => errosConsole.push(String(err)));

          await page.goto('file://' + paginapath);

          const resultado = await page.evaluate(() => {
            const container = document.querySelector('.container');
            const blocos = [...container.querySelectorAll('.bloco')];
            const colunasResolvidas = getComputedStyle(container)
              .gridTemplateColumns
              .split(' ')
              .filter(Boolean).length;
            const tops = blocos.map(b => Math.round(b.getBoundingClientRect().top));
            const linhas = new Set(tops).size;
            const overflow = document.scrollingElement.scrollWidth
              - document.documentElement.clientWidth;
            return { blocos: blocos.length, colunasResolvidas, linhas, overflow };
          });

          assert.strictEqual(resultado.blocos, 6, 'devem existir 6 blocos');
          assert.strictEqual(
            resultado.colunasResolvidas,
            cenario.colunas,
            `esperava ${cenario.colunas} colunas em ${cenario.largura}px`
          );
          assert.strictEqual(
            resultado.linhas,
            Math.ceil(6 / cenario.colunas),
            'os 6 blocos devem se distribuir nas linhas esperadas'
          );
          assert.ok(
            resultado.overflow <= 0,
            `sem overflow horizontal em ${cenario.largura}px ` +
              `(overflow=${resultado.overflow}px)`
          );
          assert.deepStrictEqual(errosConsole, [], 'sem erros no console do navegador');

          const arquivo = path.join(dirScreenshots, `responsivo-${cenario.largura}px.png`);
          await page.screenshot({ path: arquivo, fullPage: true });

          await page.close();
        }
      );
    }
  } finally {
    await browser.close();
  }
});

test('screenshots dos 4 breakpoints foram gerados', async () => {
  for (const cenario of cenarios) {
    const arquivo = path.join(dirScreenshots, `responsivo-${cenario.largura}px.png`);
    assert.ok(fs.existsSync(arquivo), `faltou o screenshot ${arquivo}`);
    assert.ok(fs.statSync(arquivo).size > 0, 'screenshot não pode ser vazio');
  }
});
