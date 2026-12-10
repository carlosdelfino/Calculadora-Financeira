/**
 * Editor multilinha de fórmulas em LaTeX/MathJax.
 * Recebe automaticamente a fita da calculadora (cada operação vira uma linha LaTeX),
 * permite ao estudante digitar suas próprias fórmulas, visualizar a renderização
 * MathJax e avaliar as expressões com os registradores atuais da HP-12C.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { MathJax } from 'better-react-mathjax';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import type { CalculatorSnapshot } from '../../../domain/calculator/model/types';
import { evaluateDocument, type LineResult } from '../../../domain/latex/LatexDocument';
import type { Scope } from '../../../domain/latex/LatexEvaluator';

/** Propriedades do editor. */
interface FormulaEditorProps {
  text: string;
  onChange: (text: string) => void;
  snapshot: CalculatorSnapshot;
  /** Envia um resultado para o registrador X da calculadora. */
  onSendToX: (value: number, source: string) => void;
  recordTape: boolean;
  onRecordTapeChange: (value: boolean) => void;
}

/** Trechos LaTeX inseridos pelos botões de atalho. */
const SNIPPETS: ReadonlyArray<{ label: string; tex: string }> = [
  { label: 'a/b', tex: '\\frac{a}{b}' },
  { label: 'xⁿ', tex: '^{n}' },
  { label: '√', tex: '\\sqrt{x}' },
  { label: '×', tex: ' \\times ' },
  { label: '( )', tex: '\\left( \\right)' },
  { label: '(1+i)ⁿ', tex: '(1+i)^{n}' },
  { label: 'ln', tex: '\\ln ' },
  { label: 'Σ', tex: '\\sum_{j=0}^{n} ' },
  { label: 'PV', tex: '\\mathrm{PV}' },
  { label: 'PMT', tex: '\\mathrm{PMT}' },
  { label: 'FV', tex: '\\mathrm{FV}' },
  { label: 'bloco', tex: '\\[  \\]' },
];

/**
 * Monta o escopo de variáveis a partir do estado da calculadora.
 * `i` é convertido para decimal, pois as fórmulas usam a taxa na forma unitária.
 * @param s Instantâneo da calculadora.
 */
export function scopeFromSnapshot(s: CalculatorSnapshot): Scope {
  const scope: Scope = {
    n: s.fin.n,
    i: s.fin.i / 100,
    PV: s.fin.pv,
    PMT: s.fin.pmt,
    FV: s.fin.fv,
    X: s.x.value,
    Y: s.y.value,
    Z: s.z.value,
    T: s.t.value,
    LASTX: s.lastX,
  };
  s.memory.slice(0, 10).forEach((v, k) => (scope[`R_${k}`] = v));
  return scope;
}

/**
 * Prepara uma linha para a pré-visualização MathJax.
 * Linhas sem delimitadores são tratadas como fórmula em bloco.
 * @param line Linha do editor.
 */
function previewLine(line: string): { kind: 'blank' | 'comment' | 'math'; content: string } {
  const trimmed = line.trim();
  if (!trimmed) return { kind: 'blank', content: '' };
  if (trimmed.startsWith('%')) return { kind: 'comment', content: trimmed.replace(/^%\s?/, '') };
  const hasDelimiters = /\\\[|\\\(|\$\$/.test(trimmed);
  return { kind: 'math', content: hasDelimiters ? trimmed : `\\[${trimmed}\\]` };
}

/**
 * Editor com pré-visualização e avaliação.
 * @param props Ver {@link FormulaEditorProps}.
 */
export function FormulaEditor({ text, onChange, snapshot, onSendToX, recordTape, onRecordTapeChange }: FormulaEditorProps) {
  const [results, setResults] = useState<LineResult[]>([]);
  const deferred = useDeferredValue(text);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document.activeElement === areaRef.current) return;
    for (const el of [areaRef.current, previewRef.current]) if (el) el.scrollTop = el.scrollHeight;
  }, [deferred]);

  /** Insere um trecho na posição do cursor. */
  const insert = (snippet: string) => {
    const area = areaRef.current;
    if (!area) return onChange(text + snippet);
    const { selectionStart: a, selectionEnd: b } = area;
    onChange(text.slice(0, a) + snippet + text.slice(b));
    requestAnimationFrame(() => {
      area.focus();
      area.selectionStart = area.selectionEnd = a + snippet.length;
    });
  };

  const lines = deferred.split('\n').slice(-200).map(previewLine);

  return (
    <section className="card editor" aria-label="Editor de fórmulas MathJax">
      <header className="card-header">
        <h2>Fórmulas e cálculos (LaTeX / MathJax)</h2>
        <label className="toggle">
          <input type="checkbox" checked={recordTape} onChange={(e) => onRecordTapeChange(e.target.checked)} />
          Registrar operações da calculadora
        </label>
      </header>
      <div className="snippets" role="toolbar" aria-label="Atalhos LaTeX">
        {SNIPPETS.map((s) => (
          <button key={s.label} type="button" className="chip" onClick={() => insert(s.tex)} title={s.tex}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="editor-grid">
        <div className="editor-input">
          <textarea
            ref={areaRef}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            rows={14}
            aria-label="Texto LaTeX"
            placeholder={'Digite uma fórmula por linha, ex.:\n\\[ M = 1000\\,(1+0{,}01)^{12} \\]\nJ = M - 1000\n% linhas iniciadas com % são comentários'}
          />
          <div className="editor-actions">
            <button type="button" className="btn primary" onClick={() => setResults(evaluateDocument(text, scopeFromSnapshot(snapshot)))}>
              Avaliar linhas
            </button>
            <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(text)}>
              Copiar
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                onChange('');
                setResults([]);
              }}
            >
              Limpar
            </button>
          </div>
          <p className="hint">
            Variáveis disponíveis: <code>n</code>, <code>i</code> (decimal), <code>PV</code>, <code>PMT</code>, <code>FV</code>, <code>X</code>, <code>Y</code>,{' '}
            <code>Z</code>, <code>T</code>, <code>R_0</code>…<code>R_9</code> e as atribuídas no próprio texto (<code>M = …</code>).
          </p>
          {results.length > 0 && (
            <ul className="results">
              {results.map((r) => (
                <li key={r.line} className={r.error ? 'err' : 'ok'}>
                  <span className="line-no">L{r.line}</span>
                  {r.error ? (
                    <span className="msg">{r.error}</span>
                  ) : (
                    <>
                      <span className="msg">
                        {r.assigned ? `${r.assigned} = ` : ''}
                        {r.value!.toLocaleString('pt-BR', { maximumFractionDigits: 8 })}
                      </span>
                      <button type="button" className="chip" onClick={() => onSendToX(r.value!, r.source)} title="Enviar para o registrador X">
                        → X
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="editor-preview" aria-label="Pré-visualização" ref={previewRef}>
          {lines.map((l, idx) =>
            l.kind === 'blank' ? (
              <div key={idx} className="pv-blank" />
            ) : l.kind === 'comment' ? (
              <div key={idx} className="pv-comment">
                {l.content}
              </div>
            ) : (
              <MathJax key={`${idx}-${l.content}`} className="pv-math">
                {l.content}
              </MathJax>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
