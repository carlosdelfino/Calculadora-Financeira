/**
 * Painel lateral explicativo da fórmula selecionada.
 * Apresenta a fórmula em destaque, a tabela de variáveis, a explicação com MathJax,
 * os passos da dedução, as observações da HP-12C e o exemplo executável tecla a tecla.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { tokenToKeys } from '../../../domain/calculator/engine/KeyPlayer';
import { KEY_INDEX } from '../../../domain/calculator/engine/KeyLayout';
import type { FinancialFormula } from '../../../domain/formulas/model';
import { RichText, Tex } from '../common/Tex';

/** Propriedades do painel. */
interface FormulaPanelProps {
  formula: FinancialFormula | undefined;
  playing: boolean;
  onTransport: (formula: FinancialFormula) => void;
  onPlay: (formula: FinancialFormula) => void;
  onStop: () => void;
}

/**
 * Converte um token em rótulos de tecla legíveis (ex.: `NPV` → `f NPV`).
 * @param token Token do exemplo.
 */
function tokenLabel(token: string): string {
  if (/^-?\d/.test(token)) return token.startsWith('-') ? `${token.slice(1).replace('.', ',')} CHS` : token.replace('.', ',');
  const keys = tokenToKeys(token);
  const last = KEY_INDEX.get(keys[keys.length - 1]);
  if (keys[0] === 'f' && keys.length === 2 && /^\d$/.test(keys[1])) return `f ${keys[1]}`;
  if (keys[0] === 'f') return `f ${last?.f?.label ?? ''}`;
  if (keys[0] === 'g') return `g ${last?.g?.label ?? ''}`;
  return last?.label ?? token;
}

/** Mensagem exibida sem seleção. */
function EmptyPanel() {
  return (
    <aside className="card panel">
      <h2>Explicação da fórmula</h2>
      <RichText text={'Selecione uma fórmula no combobox acima. Ela será transportada para o visor e para o editor, e aqui aparecerá a explicação detalhada, por exemplo a equação geral da HP-12C:'} />
      <Tex tex={'PV(1+i)^{n} + PMT(1+i\\,s)\\frac{(1+i)^{n}-1}{i} + FV = 0'} />
      <RichText text={'Você também pode digitar na calculadora: cada tecla gera uma linha **LaTeX** no editor, mostrando a forma algébrica da operação RPN.'} />
    </aside>
  );
}

/**
 * Painel lateral.
 * @param props Ver {@link FormulaPanelProps}.
 */
export function FormulaPanel({ formula, playing, onTransport, onPlay, onStop }: FormulaPanelProps) {
  if (!formula) return <EmptyPanel />;
  return (
    <aside className="card panel" aria-label="Explicação da fórmula">
      <span className="badge">{formula.category}</span>
      <h2>{formula.title}</h2>
      <div className="panel-formula">
        <Tex tex={formula.tex} />
      </div>

      <h3>Variáveis</h3>
      <table className="vars">
        <tbody>
          {formula.variables.map((v) => (
            <tr key={v.symbol}>
              <td className="sym">
                <Tex tex={v.symbol} inline />
              </td>
              <td>{v.meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Entendendo a fórmula</h3>
      {formula.explanation.map((p) => (
        <RichText key={p} text={p} />
      ))}

      {formula.steps && (
        <>
          <h3>Passo a passo</h3>
          <ol className="steps">
            {formula.steps.map((s) => (
              <li key={s}>
                <Tex tex={s} />
              </li>
            ))}
          </ol>
        </>
      )}

      <h3>Na HP-12C</h3>
      <RichText text={formula.hpNotes} />

      <h3>Exemplo</h3>
      <RichText text={formula.example.statement} />
      <div className="key-seq" aria-label="Sequência de teclas">
        {formula.example.keys.map((k, idx) => (
          <kbd key={`${k}-${idx}`}>{tokenLabel(k)}</kbd>
        ))}
      </div>
      <p className="expected">
        Resultado esperado: <strong>{formula.example.expectedLabel}</strong>
      </p>
      <div className="panel-actions">
        <button type="button" className="btn" onClick={() => onTransport(formula)}>
          Transportar para a calculadora
        </button>
        {playing ? (
          <button type="button" className="btn danger" onClick={onStop}>
            Parar
          </button>
        ) : (
          <button type="button" className="btn primary" onClick={() => onPlay(formula)}>
            ▶ Executar exemplo na HP-12C
          </button>
        )}
      </div>
    </aside>
  );
}
