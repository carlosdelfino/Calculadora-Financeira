![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Requisitos&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=carlosdelfino.Calculadora-Financeira.REQUIREMENTS)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/carlosdelfino/Calculadora-Financeira)](https://github.com/carlosdelfino/Calculadora-Financeira/issues)

# Requisitos — Calculadora Financeira HP-12C Educacional

## Propósito e escopo

Aplicação web estática (Vite + React + TypeScript) que reproduz o
comportamento essencial da HP-12C para fins **educacionais**, exibindo em
LaTeX/MathJax as fórmulas de cada operação. Fora do escopo: programação da
calculadora, PRICE/YTM, contas de usuário e backend.

## Histórias de usuário (XP)

| ID | Como… | quero… | para… |
|---|---|---|---|
| HU-01 | estudante | usar a calculadora RPN como uma HP-12C | praticar os mesmos procedimentos de sala de aula |
| HU-02 | estudante | ver a fórmula algébrica de cada tecla pressionada | entender o que a calculadora está calculando |
| HU-03 | estudante | escolher uma fórmula financeira num combobox | levá-la à calculadora e estudá-la |
| HU-04 | estudante | ler uma explicação detalhada com fórmulas renderizadas | compreender variáveis, dedução e uso na HP-12C |
| HU-05 | estudante | executar um exemplo tecla a tecla | aprender a sequência correta de teclas |
| HU-06 | professor | digitar fórmulas em LaTeX e avaliá-las | montar exercícios e conferir resultados |
| HU-07 | mantenedor | publicar automaticamente a cada push | manter a versão web atualizada sem passos manuais |

## Requisitos funcionais

| ID | Requisito | Critério de aceite | Teste |
|---|---|---|---|
| RF-01 | Pilha RPN de 4 níveis com LAST X, ENTER, CLx, R↓, x≷y, CHS, EEX, FIX n, g ← e operações aritméticas, percentuais e matemáticas. Cada item da pilha guarda a expressão LaTeX de origem. | `3 ENTER 4 + 5 ×` → X = 35 e expressão `\left(3 + 4\right) \times 5`; divisão por zero → `Error 0`, limpo pela próxima tecla. | `engine.test.ts` (RF-01) |
| RF-02 | TVM pela equação geral `PV(1+i)^n + PMT(1+is)((1+i)^n−1)/i + FV = 0`, BEGIN/END; tecla financeira armazena X, ou calcula se pressionada logo após outra tecla financeira; n arredondado para cima (regra HP); 12× e 12÷. | FV, PV, PMT (END/BEGIN), i (numérico) e n conferem com valores de referência; sinais incoerentes → `Error 5`. | `engine.test.ts` (RF-02) |
| RF-03 | CFo/CFj/Nj, NPV (resultado também em PV), IRR (resultado em i), AMORT (juros arredondados ao FIX), INT (360/365). | NPV/IRR de referência; IRR sem troca de sinal → `Error 3`; AMORT do 1º mês; INT + soma do principal. | `engine.test.ts` (RF-03) |
| RF-04 | Memória STO/RCL (R0–R9, R.0–R.9, aritmética), RCL financeiro, estatística (Σ+, Σ−, x̄, s, x̂, ŷ, x̄w), depreciação SL/SOYD/DB, DATE e ΔDYS (D.MY/M.DY); funções não implementadas → `Error 9`. | Casos de referência; data inválida → `Error 8`. | `engine.test.ts` (RF-04) |
| RF-05 | Catálogo com fórmulas agrupadas por categoria, cada uma com LaTeX, variáveis, explicação, passos opcionais, notas HP-12C e exemplo executável com valor esperado. | Ids únicos; **todo** exemplo executado no motor resulta no valor documentado (tolerância padrão 0,01). | `catalog.test.ts` |
| RF-06 | Editor multilinha: recebe a fita (linha `% [teclas]` + `\[ fórmula \]`), pré-visualiza em MathJax, avalia linhas (atribuições com `=` ou `\leftarrow`, cadeias de igualdade, `%` comentário, linhas só `\text{}` ignoradas) com variáveis da calculadora; resultado pode ser enviado para X. | Precedência, frações, raízes, potências, multiplicação implícita, números pt-BR (`1.234{,}5`, `1.000`), erros didáticos. | `evaluator.test.ts` |
| RF-07 | Visor gráfico: número estilo LCD, anunciadores (f, g, prefixos STO/RCL, BEGIN, D.MY, SCI), fórmula estruturada da última operação (MathJax), expressão de X, pilha e registradores financeiros. | Verificação visual (navegador). | manual |
| RF-08 | Combobox de fórmulas: ao selecionar, a fórmula aparece no visor e é anexada ao editor; o id fica no hash da URL (`#vpl-npv`). | Verificação visual. | manual |
| RF-09 | Painel lateral com explicação MathJax e botões "Transportar" e "Executar exemplo" (reprodução animada cancelável com destaque da tecla). | Exemplo da Tabela Price termina com visor `-976,07`. | manual (Playwright) |
| RF-10 | Build e deploy por GitHub Actions: `npm ci`, `npm test`, `npm run build` (base `/<repo>/`) e publicação de `dist/` no branch `gh-pages`. | Workflow verde e site acessível em GitHub Pages. | CI |
| RF-11 | Google AdSense e Analytics portados do site Jekyll: loader `adsbygoogle.js` (client `ca-pub-1710447158146560`) no `<head>`, bloco horizontal responsivo 728x90/468x60 (slot `7597186332`) no rodapé e `gtag.js` com a propriedade `UA-21710445-1`. | Scripts presentes no `index.html` gerado; unidade renderizada sem quebrar a página (falha de bloqueador logada). | manual |

## Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF-01 | Arquitetura em camadas DDD (`domain` sem dependência de React; `ui` consome via hook). Padrões: Factory/Singleton (`CalculatorFactory`, `LoggerFactory`, `FormulaRepository`), Command (comandos), Strategy (solucionadores TVM, depreciação), Observer (motor → UI), Repository (catálogo). |
| RNF-02 | Logs estruturados `[YYYY-MM-DD HH:MM:SS] [arquivo:função:linha] NÍVEL mensagem - params`; nível `warn` em produção, configurável por `localStorage['calc.logLevel']`. |
| RNF-03 | Segurança: app estático, sem segredos; avaliador sem `eval`; erros exibidos como códigos "Error n" com explicação, sem pilha de chamadas; workflow com `contents: write` apenas. |
| RNF-04 | Arquivos < 2000 linhas, funções pequenas (baixa complexidade ciclomática), código documentado (JSDoc + cabeçalho de autor). |
| RNF-05 | Responsivo: 3 áreas em telas largas, coluna única abaixo de 1180 px. Paleta Rapport (`.devin/rules/paleta.md`). |
| RNF-06 | Dependências com versões exatas, publicadas há pelo menos 7 dias na data de adoção. |

## Convenções

- Sinais de fluxo de caixa da HP-12C: saídas negativas, entradas positivas.
- `i` nos registradores é percentual; no editor LaTeX, `i` é decimal (`i/100`).
- MathJax: delimitadores `\( \)`, `\[ \]` e `$$ $$` (o `$` simples é desativado por conflitar com "R$").

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-12-10 | 0.1.0 | Requisitos iniciais (RF-01 a RF-10, RNF-01 a RNF-06) |
| 2026-12-10 | 0.1.1 | RF-11: AdSense e Google Analytics portados do site Jekyll |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
