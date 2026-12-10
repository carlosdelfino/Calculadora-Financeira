/**
 * Visor gráfico da calculadora.
 * Além do número no estilo LCD da HP-12C, exibe anunciadores (f, g, BEGIN, D.MY, prefixos),
 * a fórmula estruturada da última operação renderizada com MathJax e a pilha RPN.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { texNumber } from '../../../domain/calculator/latex/TexBuilder';
import type { CalculatorSnapshot } from '../../../domain/calculator/model/types';
import { Tex } from '../common/Tex';

/** Propriedades do visor. */
interface DisplayProps {
  snapshot: CalculatorSnapshot;
}

/** Linha da pilha exibida na lateral do visor. */
function StackRow({ name, value }: { name: string; value: number }) {
  return (
    <div className="stack-row">
      <span className="stack-name">{name}</span>
      <span className="stack-value">{value.toLocaleString('pt-BR', { maximumFractionDigits: 6 })}</span>
    </div>
  );
}

/**
 * Monta a expressão estruturada de X (`expressão = valor`) quando ela não é um simples literal.
 * @param snapshot Estado atual.
 */
function xExpression(snapshot: CalculatorSnapshot): string {
  const { x } = snapshot;
  const literal = texNumber(x.value);
  return x.tex === literal ? `X = ${literal}` : `X = ${x.tex} = ${literal}`;
}

/**
 * Visor gráfico.
 * @param props Ver {@link DisplayProps}.
 */
export function Display({ snapshot }: DisplayProps) {
  const { prefix, fin, dateFormat, error, formula, decimals } = snapshot;
  const annunciators = [
    { id: 'f', on: prefix === 'f', label: 'f', cls: 'ann-f' },
    { id: 'g', on: prefix === 'g', label: 'g', cls: 'ann-g' },
    { id: 'reg', on: !!prefix && prefix !== 'f' && prefix !== 'g', label: prefix && prefix.length > 1 ? prefix : 'STO', cls: '' },
    { id: 'begin', on: fin.begin, label: 'BEGIN', cls: '' },
    { id: 'dmy', on: dateFormat === 'DMY', label: 'D.MY', cls: '' },
    { id: 'sci', on: decimals < 0, label: 'SCI', cls: '' },
  ];
  return (
    <div className="display" role="region" aria-label="Visor da calculadora">
      <div className="display-main">
        <div className="lcd" aria-live="polite">
          <span className={`lcd-number${error ? ' lcd-error' : ''}`}>{snapshot.display}</span>
          <div className="annunciators">
            {annunciators.map((a) => (
              <span key={a.id} className={`ann ${a.cls} ${a.on ? 'on' : ''}`}>
                {a.label}
              </span>
            ))}
          </div>
        </div>
        <div className="display-formula">
          <div className="display-formula-title">{formula?.title ?? 'Expressão em X'}</div>
          <div className="display-formula-body">
            <Tex tex={formula?.tex ?? xExpression(snapshot)} />
          </div>
          {formula && (
            <div className="display-x">
              <Tex tex={xExpression(snapshot)} />
            </div>
          )}
        </div>
      </div>
      <div className="display-side">
        <div className="side-title">Pilha</div>
        <StackRow name="T" value={snapshot.t.value} />
        <StackRow name="Z" value={snapshot.z.value} />
        <StackRow name="Y" value={snapshot.y.value} />
        <StackRow name="X" value={snapshot.x.value} />
        <div className="side-title">Financeiro</div>
        <StackRow name="n" value={fin.n} />
        <StackRow name="i %" value={fin.i} />
        <StackRow name="PV" value={fin.pv} />
        <StackRow name="PMT" value={fin.pmt} />
        <StackRow name="FV" value={fin.fv} />
      </div>
    </div>
  );
}
