/**
 * Teclado da HP-12C renderizado a partir do leiaute de domínio.
 * Mostra os rótulos f (dourado, acima), primário (face) e g (inferior), destaca o
 * prefixo ativo e a tecla sendo reproduzida por um exemplo do catálogo.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { KEY_ROWS, type KeyDef } from '../../../domain/calculator/engine/KeyLayout';
import type { Prefix } from '../../../domain/calculator/model/types';

/** Propriedades do teclado. */
interface KeypadProps {
  prefix: Prefix;
  /** Tecla destacada (reprodução de exemplo ou teclado físico). */
  activeKey: string | null;
  onPress: (keyId: string) => void;
}

/** Uma tecla. */
function Key({ def, prefix, active, onPress }: { def: KeyDef; prefix: Prefix; active: boolean; onPress: (id: string) => void }) {
  const title = [def.hint, def.f && `f: ${def.f.label}`, def.g && `g: ${def.g.label}`].filter(Boolean).join(' · ');
  return (
    <div className={`key-cell${def.tall ? ' tall' : ''}`}>
      <span className={`f-label${prefix === 'f' ? ' hot' : ''}`}>{def.f?.label ?? '\u00a0'}</span>
      <button
        type="button"
        className={`key key-${def.kind}${active ? ' active' : ''}`}
        onClick={() => onPress(def.id)}
        title={title}
        aria-label={title}
      >
        <span className="key-main">{def.label}</span>
        <span className={`g-label${prefix === 'g' ? ' hot' : ''}`}>{def.g?.label ?? '\u00a0'}</span>
      </button>
    </div>
  );
}

/**
 * Teclado completo (4 × 10, ENTER ocupando duas linhas; a célula sob o ENTER
 * é preenchida automaticamente pelo CSS Grid).
 * @param props Ver {@link KeypadProps}.
 */
export function Keypad({ prefix, activeKey, onPress }: KeypadProps) {
  return (
    <div className="keypad">
      {KEY_ROWS.flat().map((def) =>
        def ? <Key key={def.id} def={def} prefix={prefix} active={activeKey === def.id} onPress={onPress} /> : null,
      )}
    </div>
  );
}
