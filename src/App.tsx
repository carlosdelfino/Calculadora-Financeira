/**
 * Componente raiz da Calculadora Financeira educacional.
 * Orquestra o combobox de fórmulas, a calculadora HP-12C, o editor LaTeX e o
 * painel explicativo, ligando a fita do motor ao editor e o catálogo ao visor.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TapeEntry } from './domain/calculator/model/types';
import { FormulaRepository } from './domain/formulas/FormulaRepository';
import type { FinancialFormula } from './domain/formulas/model';
import { LoggerFactory } from './shared/logging/Logger';
import { AdBanner } from './ui/components/ads/AdBanner';
import { Calculator } from './ui/components/calculator/Calculator';
import { FormulaEditor } from './ui/components/editor/FormulaEditor';
import { FormulaPanel } from './ui/components/formulas/FormulaPanel';
import { FormulaSelector } from './ui/components/formulas/FormulaSelector';
import { useCalculator } from './ui/hooks/useCalculator';
import { ExamplePlayer } from './ui/services/ExamplePlayer';

const log = LoggerFactory.get('App.tsx');

/** Chave de persistência do texto do editor no navegador. */
const EDITOR_STORAGE_KEY = 'calc.editorText';
/** Limite de caracteres persistidos/mantidos no editor, evitando degradar a renderização MathJax. */
const EDITOR_MAX_CHARS = 60_000;

/** Texto inicial didático do editor. */
const INITIAL_TEXT = String.raw`% Bem-vindo! Cada tecla da calculadora gera aqui a fórmula correspondente.
% Você também pode digitar fórmulas em LaTeX e clicar em "Avaliar linhas".
\[ FV = PV\,(1+i)^{n} \]
M = 1000\,(1+0{,}01)^{12}
J = M - 1000
`;

/**
 * Converte uma entrada da fita em linhas do editor.
 * @param e Entrada da fita.
 */
function tapeToText(e: TapeEntry): string {
  const comment = e.comment ? `\n% ${e.comment}` : '';
  return `% [${e.keys}]\n\\[ ${e.tex} \\]${comment}\n`;
}

/** Anexa texto ao editor respeitando o limite de tamanho. */
function appendText(prev: string, addition: string): string {
  const next = (prev && !prev.endsWith('\n') ? prev + '\n' : prev) + addition;
  return next.length > EDITOR_MAX_CHARS ? next.slice(next.length - EDITOR_MAX_CHARS) : next;
}

/** Aplicação. */
export default function App() {
  const { engine, snapshot } = useCalculator();
  const repo = FormulaRepository.getInstance();
  const [formulaId, setFormulaId] = useState(() => decodeURIComponent(window.location.hash.slice(1)));
  const [text, setText] = useState(() => localStorage.getItem(EDITOR_STORAGE_KEY) ?? INITIAL_TEXT);
  const [recordTape, setRecordTape] = useState(true);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const recordRef = useRef(recordTape);
  recordRef.current = recordTape;

  const player = useMemo(() => new ExamplePlayer(engine, setActiveKey), [engine]);
  const formula = repo.byId(formulaId);

  useEffect(() => engine.subscribeTape((e) => recordRef.current && setText((prev) => appendText(prev, tapeToText(e)))), [engine]);

  useEffect(() => {
    const onHash = () => setFormulaId(decodeURIComponent(window.location.hash.slice(1)));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => localStorage.setItem(EDITOR_STORAGE_KEY, text), 400);
    return () => clearTimeout(id);
  }, [text]);

  const transport = useCallback(
    (f: FinancialFormula) => {
      engine.presentFormula(f.title, f.tex);
      setText((prev) => appendText(prev, `% ── Fórmula: ${f.title} ──\n\\[ ${f.tex} \\]\n`));
      log.info('transport', 'fórmula transportada', { id: f.id });
    },
    [engine],
  );

  const selectFormula = (id: string) => {
    setFormulaId(id);
    history.replaceState(null, '', id ? `#${id}` : window.location.pathname);
    const f = repo.byId(id);
    if (f) transport(f);
  };

  const play = async (f: FinancialFormula) => {
    setPlaying(true);
    setText((prev) => appendText(prev, `% ▶ Exemplo: ${f.example.statement}\n`));
    try {
      await player.play(f.example.keys);
    } finally {
      setPlaying(false);
    }
  };

  const stop = () => {
    player.cancel();
    setPlaying(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Calculadora Financeira HP-12C</h1>
          <p className="subtitle">RPN educacional com visor gráfico e fórmulas em MathJax</p>
        </div>
        <FormulaSelector value={formula ? formulaId : ''} onChange={selectFormula} />
      </header>
      <main className="app-main">
        <div className="app-left">
          <Calculator activeKey={activeKey} />
          <FormulaEditor
            text={text}
            onChange={setText}
            snapshot={snapshot}
            onSendToX={(value, source) => engine.pushValue(value, source)}
            recordTape={recordTape}
            onRecordTapeChange={setRecordTape}
          />
        </div>
        <FormulaPanel formula={formula} playing={playing} onTransport={transport} onPlay={play} onStop={stop} />
      </main>
      <AdBanner />
      <footer className="app-footer">
        © Carlos Delfino · <a href="mailto:consultoria@carlosdelfino.eti.br">consultoria@carlosdelfino.eti.br</a> · Licença CC BY-SA 4.0 · Projeto
        educacional, não afiliado à HP Inc.
      </footer>
    </div>
  );
}
