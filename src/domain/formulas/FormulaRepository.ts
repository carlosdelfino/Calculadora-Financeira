/**
 * Repositório do catálogo de fórmulas financeiras (padrões Repository e Singleton).
 * Abstrai a origem das fórmulas (hoje estáticas, em módulos TypeScript) para que a
 * interface consulte por id/categoria sem conhecer a organização dos arquivos.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { LoggerFactory } from '../../shared/logging/Logger';
import { annuityFormulas } from './catalog/annuities';
import { cashFlowFormulas } from './catalog/cashflow';
import { interestFormulas } from './catalog/interest';
import { depreciationStatsFormulas, discountPercentFormulas } from './catalog/misc';
import { rateFormulas } from './catalog/rates';
import type { FinancialFormula, FormulaCategory } from './model';

const log = LoggerFactory.get('FormulaRepository.ts');

/** Contrato do repositório (permite trocar por uma fonte remota no futuro). */
export interface FormulaSource {
  list(): readonly FinancialFormula[];
  byId(id: string): FinancialFormula | undefined;
  grouped(): ReadonlyArray<{ category: FormulaCategory; formulas: FinancialFormula[] }>;
}

/** Repositório em memória com o catálogo embarcado. */
export class FormulaRepository implements FormulaSource {
  private static instance: FormulaRepository | undefined;
  private readonly formulas: readonly FinancialFormula[];
  private readonly index: ReadonlyMap<string, FinancialFormula>;

  private constructor() {
    this.formulas = [...interestFormulas, ...annuityFormulas, ...rateFormulas, ...cashFlowFormulas, ...discountPercentFormulas, ...depreciationStatsFormulas];
    this.index = new Map(this.formulas.map((f) => [f.id, f]));
    if (this.index.size !== this.formulas.length) log.error('constructor', 'ids duplicados no catálogo de fórmulas');
    log.info('constructor', 'catálogo carregado', { total: this.formulas.length });
  }

  /** @returns Instância única. */
  static getInstance(): FormulaRepository {
    FormulaRepository.instance ??= new FormulaRepository();
    return FormulaRepository.instance;
  }

  /** @returns Todas as fórmulas na ordem didática. */
  list(): readonly FinancialFormula[] {
    return this.formulas;
  }

  /**
   * Busca uma fórmula pelo id.
   * @param id Identificador estável.
   */
  byId(id: string): FinancialFormula | undefined {
    return this.index.get(id);
  }

  /** @returns Fórmulas agrupadas por categoria, preservando a ordem de aparição. */
  grouped(): ReadonlyArray<{ category: FormulaCategory; formulas: FinancialFormula[] }> {
    const groups = new Map<FormulaCategory, FinancialFormula[]>();
    this.formulas.forEach((f) => groups.set(f.category, [...(groups.get(f.category) ?? []), f]));
    return [...groups].map(([category, formulas]) => ({ category, formulas }));
  }
}
