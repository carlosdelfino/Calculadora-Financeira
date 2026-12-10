![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=AGENTS&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=carlosdelfino.Calculadora-Financeira.AGENTS)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/carlosdelfino/Calculadora-Financeira)](https://github.com/carlosdelfino/Calculadora-Financeira/issues)

# Instruções para agentes

## Comandos de verificação

```bash
npm ci
npm test          # Vitest (domínio: motor, catálogo, avaliador LaTeX)
npm run build     # tsc -b + vite build (base /Calculadora-Financeira/)
npm run dev       # servidor local em /Calculadora-Financeira/
```

Antes de concluir uma mudança: `npm test` e `npm run build` devem passar.

## Regras do projeto

- Ao adicionar/alterar uma fórmula em `src/domain/formulas/catalog/`, o exemplo
  é validado automaticamente em `catalog.test.ts`: ajuste `expected` com um
  cálculo independente, nunca a partir da própria calculadora.
- Novas teclas/funções: declarar em `engine/KeyLayout.ts` e implementar como
  comando em `commands/` (padrão Command), registrando-o em `CalculatorFactory`.
- Requisitos em `REQUIREMENTS.md` (IDs RF/RNF citados nos testes).
- Deploy: `.github/workflows/deploy.yml` publica `dist/` no branch `gh-pages`.

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-12-10 | 0.1.0 | Instruções iniciais |
| 2026-12-10 | 0.1.1 | AdSense/Analytics: IDs fixos em `index.html` e `src/ui/components/ads/AdBanner.tsx` |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
