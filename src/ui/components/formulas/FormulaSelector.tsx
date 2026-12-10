/**
 * Combobox de fórmulas financeiras agrupadas por categoria.
 * Ao selecionar, a fórmula é transportada para a calculadora (visor e editor)
 * e detalhada no painel lateral.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { FormulaRepository } from '../../../domain/formulas/FormulaRepository';

/** Propriedades do seletor. */
interface FormulaSelectorProps {
  value: string;
  onChange: (id: string) => void;
}

/**
 * Seletor com `<optgroup>` por categoria (acessível e nativo em dispositivos móveis).
 * @param props Ver {@link FormulaSelectorProps}.
 */
export function FormulaSelector({ value, onChange }: FormulaSelectorProps) {
  const groups = FormulaRepository.getInstance().grouped();
  return (
    <label className="formula-selector">
      <span>Fórmula financeira</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Selecionar fórmula financeira">
        <option value="">— selecione uma fórmula para transportar à calculadora —</option>
        {groups.map((g) => (
          <optgroup key={g.category} label={g.category}>
            {g.formulas.map((f) => (
              <option key={f.id} value={f.id}>
                {f.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
