/**
 * Componentes de renderização MathJax.
 * `Tex` renderiza uma fórmula LaTeX (bloco ou inline) e `RichText` renderiza texto
 * com negrito em Markdown simples (`**texto**`) e matemática inline `\( … \)`.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { MathJax } from 'better-react-mathjax';
import { Fragment, type ReactNode } from 'react';

/** Propriedades de {@link Tex}. */
interface TexProps {
  /** Fórmula LaTeX sem delimitadores. */
  tex: string;
  /** `true` para inline; padrão bloco (display). */
  inline?: boolean;
  className?: string;
}

/**
 * Renderiza uma fórmula com MathJax, re-tipografando quando ela muda.
 * @param props Ver {@link TexProps}.
 */
export function Tex({ tex, inline = false, className }: TexProps) {
  const content = inline ? `\\(${tex}\\)` : `\\[${tex}\\]`;
  return (
    <MathJax dynamic inline={inline} className={className} key={content}>
      {content}
    </MathJax>
  );
}

/**
 * Converte `**negrito**` em `<strong>`, preservando o restante do texto para o MathJax.
 * @param text Parágrafo.
 */
function withBold(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
    part.startsWith('**') ? <strong key={idx}>{part.slice(2, -2)}</strong> : <Fragment key={idx}>{part}</Fragment>,
  );
}

/**
 * Parágrafo com matemática inline e negrito.
 * @param props `text` com `\( … \)` e `**…**`.
 */
export function RichText({ text, as = 'p' }: { text: string; as?: 'p' | 'span' | 'div' }) {
  const Tag = as;
  return (
    <MathJax dynamic key={text}>
      <Tag>{withBold(text)}</Tag>
    </MathJax>
  );
}
