# Atividade Prática — Responsividade com Media Queries

Página web simples construída com **HTML + CSS** (sem JavaScript), contendo **6 blocos** dentro de uma `<div>` (os seis países mais visitados do mundo), com **responsividade implementada via Media Queries**.

## Estrutura

| Arquivo | Descrição |
| --- | --- |
| `index.html` | Página com a `<div class="container">` e os 6 blocos |
| `style.css` | Estilos + Media Queries (mobile first) |
| `tests/` | Testes automatizados (estrutura e comportamento no navegador) |

## Breakpoints (largura mínima)

| Breakpoint | Disposição dos 6 blocos |
| --- | --- |
| 1280px | 6 colunas — cada bloco em uma coluna |
| 768px | 3 colunas |
| 480px | 2 colunas |
| Menor que 480px | 1 única coluna |

## Como executar a página

Basta abrir o `index.html` no navegador e redimensionar a janela (no Replit, use o botão **Run**).

## Como executar os testes

```bash
npm install           # instala o Playwright
npx playwright install chromium   # baixa o navegador para os testes
npm test              # roda todos os testes
```

Ou cada suíte separadamente:

```bash
npm run test:estrutura   # valida HTML e CSS sem navegador
npm run test:browser     # valida a responsividade real no Chromium
```

Os testes de navegador geram screenshots em `tests/screenshots/` para cada largura testada (400px, 500px, 800px e 1300px).
