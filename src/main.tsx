/**
 * Ponto de entrada da aplicação React.
 * Configura o MathJax 3 (delimitador inline `\( \)` e bloco `\[ \]`/`$$ $$`; o `$` simples
 * foi desativado porque conflita com o símbolo monetário R$ nos textos)
 * uma única vez para toda a árvore e monta o componente raiz.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { MathJaxContext } from 'better-react-mathjax';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { LoggerFactory } from './shared/logging/Logger';
import './ui/styles/global.css';

/** Configuração do MathJax 3 (carregado da CDN pelo better-react-mathjax). */
const MATHJAX_CONFIG = {
  tex: {
    inlineMath: [['\\(', '\\)']],
    displayMath: [
      ['\\[', '\\]'],
      ['$$', '$$'],
    ],
    processEscapes: true,
  },
  options: { enableMenu: false },
  startup: { typeset: false },
};

const log = LoggerFactory.get('main.tsx');
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Elemento #root não encontrado');

createRoot(rootElement).render(
  <StrictMode>
    <MathJaxContext version={3} config={MATHJAX_CONFIG} onError={(e) => log.error('MathJaxContext', 'falha ao carregar MathJax', { error: String(e) })}>
      <App />
    </MathJaxContext>
  </StrictMode>,
);
log.info('render', 'aplicação iniciada');
