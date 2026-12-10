![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Calculadora%20Financeira%20HP-12C&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=carlosdelfino.Calculadora-Financeira.README)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/carlosdelfino/Calculadora-Financeira)](https://github.com/carlosdelfino/Calculadora-Financeira/issues)

# Calculadora Financeira HP-12C Educacional

Calculadora financeira **RPN** inspirada na HP-12C, feita para o ensino de
matemática financeira. Cada tecla pressionada vira uma **fórmula LaTeX**
renderizada com **MathJax**, de modo que o estudante enxerga a forma
algébrica do que a calculadora está fazendo.

Publicação: <https://carlosdelfino.github.io/Calculadora-Financeira/>

## Funcionalidades

| Área | Descrição |
|---|---|
| Calculadora RPN | Pilha X/Y/Z/T, LAST X, ENTER, CHS, EEX, FIX n, aritmética, %, Δ%, %T, yˣ, 1/x, √x, eˣ, LN, n!, FRAC, INTG, x², R↓, x≷y, STO/RCL (R0–R9, R.0–R.9, STO + − × ÷). |
| Financeiro | n, i, PV, PMT, FV (equação geral da HP-12C, BEGIN/END), 12×, 12÷, CFo/CFj/Nj, NPV, IRR, AMORT, INT (360/365), RND. |
| Outros | Depreciação SL/SOYD/DB, estatística Σ+/Σ−, x̄, s, x̂,r, ŷ,r, x̄w, datas DATE/ΔDYS (D.MY e M.DY). |
| Visor gráfico | LCD com anunciadores (f, g, BEGIN, D.MY, prefixos), fórmula estruturada da última operação em MathJax, pilha e registradores financeiros. |
| Editor LaTeX | Campo multilinha que recebe a "fita" da calculadora (cada operação = uma linha `\[ … \]`), aceita fórmulas digitadas, mostra a pré-visualização MathJax e **avalia** as linhas com os valores atuais (`n`, `i`, `PV`, `PMT`, `FV`, `X`…`T`, `R_0`…`R_9` e variáveis atribuídas). |
| Catálogo de fórmulas | Combobox com 28 fórmulas (juros, séries, taxas, VPL/TIR, Price/SAC, descontos, percentuais, depreciação, estatística e datas). A fórmula selecionada é transportada para o visor e o editor. |
| Painel lateral | Explicação detalhada com MathJax: variáveis, dedução passo a passo, uso na HP-12C e exemplo executável tecla a tecla (▶ Executar exemplo). |

Funções de programação (P/R, R/S, SST, GTO…), PRICE e YTM exibem `Error 9`
(não disponíveis nesta versão educacional).

## Requisitos

- Node.js **22.12+** (Vite 8)
- npm 10+

## Uso local

```bash
npm ci            # instala dependências travadas no package-lock.json
npm run dev       # http://localhost:5173/Calculadora-Financeira/
npm test          # testes unitários/integração (Vitest)
npm run build     # typecheck (tsc -b) + build de produção em dist/
npm run preview   # serve o build de dist/
```

Atalhos do teclado físico (fora do editor): dígitos, `.`/`,`, `+ - * /`,
`Enter` = ENTER, `Backspace` = g ←, `Esc` = CLx, `^` = yˣ, `%` = %.

O nível de log no navegador pode ser alterado com
`localStorage.setItem('calc.logLevel', 'debug')` (padrão: `warn` em produção,
`info` em desenvolvimento).

## Publicação (GitHub Actions → gh-pages)

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
executa a cada push em `main`/`master` (ou manualmente):

1. `npm ci` → `npm test` → `npm run build` com `VITE_BASE=/<nome-do-repo>/`;
2. publica `dist/` no branch **`gh-pages`** (`peaceiris/actions-gh-pages`).

Configuração única no GitHub: **Settings → Pages → Build and deployment →
Source: Deploy from a branch → Branch: `gh-pages` / `(root)`**.
Para domínio próprio, defina `VITE_BASE=/` no workflow.

## Arquitetura

```text
src/
├── shared/logging/          Logger estruturado (Factory + Singleton)
├── domain/
│   ├── calculator/          Motor HP-12C (DDD: modelo, comandos, finanças, LaTeX)
│   │   ├── engine/          Hp12cEngine (Observer), RpnStack, NumberEntry, KeyLayout, KeyPlayer
│   │   ├── commands/        Padrão Command: aritmética, pilha, financeiro, análise, memória
│   │   ├── finance/         TVM, NPV/IRR, AMORT/INT, depreciação (Strategy), datas, estatística
│   │   ├── latex/           TexBuilder (expressões estruturadas) e TvmTex (fórmulas TVM)
│   │   └── CalculatorFactory.ts
│   ├── formulas/            Catálogo (Repository + Singleton) e fórmulas por categoria
│   └── latex/               Lexer + parser descendente recursivo (sem eval) e avaliação por linha
└── ui/                      Componentes React (calculadora, editor, painel), hook e ExamplePlayer
```

- O motor não conhece React: a UI assina o estado via `useSyncExternalStore`.
- Cada valor da pilha carrega sua expressão LaTeX, o que permite mostrar
  `\left(3+4\right)\times 5 = 35` após `3 ENTER 4 + 5 ×`.
- MathJax 3 é carregado da CDN (cdnjs) pelo `better-react-mathjax`; o `$`
  simples **não** é delimitador (conflita com "R$"), use `\( … \)` e `\[ … \]`.

## Segurança e operação

- Aplicação 100 % estática: não há backend, autenticação ou segredos.
- Telemetria e publicidade (mesmas do site Jekyll): Google Analytics `gtag.js`
  (`UA-21710445-1`) e Google AdSense (`ca-pub-1710447158146560`, bloco
  horizontal responsivo no rodapé via `AdBanner`). Ambos carregam scripts de
  terceiros somente no navegador do usuário; bloqueadores apenas desativam o
  anúncio, sem afetar a calculadora.
- O avaliador de fórmulas não usa `eval`/`Function`; aceita apenas a gramática documentada.
- O texto do editor é salvo somente no `localStorage` do navegador do usuário.
- O workflow usa o `GITHUB_TOKEN` com permissão mínima `contents: write`.

## Documentação

- [REQUIREMENTS.md](REQUIREMENTS.md) — requisitos, histórias de usuário e critérios de aceite.
- [AGENTS.md](AGENTS.md) — comandos de verificação para agentes.

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-12-10 | 0.1.0 | Versão inicial: motor HP-12C, visor gráfico, editor LaTeX, catálogo de fórmulas e deploy em gh-pages |
| 2026-12-10 | 0.1.1 | Google AdSense e Google Analytics portados do site Jekyll |

## Autor

Carlos Delfino — consultoria@carlosdelfino.eti.br — WhatsApp +55 (85) 98520-5490

Projeto educacional, sem afiliação com a HP Inc. "HP-12C" é marca de seu respectivo titular.

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
