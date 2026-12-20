import type { ReactNode } from 'react';

const KEYWORDS = new Set([
  'def',
  'class',
  'return',
  'if',
  'else',
  'for',
  'in',
  'not',
  'raise',
  'try',
  'except',
  'import',
  'from',
  'None',
]);

const TYPES = new Set([
  'Cart',
  'Card',
  'Receipt',
  'Tx',
  'OrderError',
  'TimeoutError',
  'NotImplementedError',
  'Callable',
  'Exception',
  'int',
  'str',
]);

export const highlightPythonLine = (line: string): ReactNode => {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) {
    return <span className="tok-comment">{line}</span>;
  }
  if (trimmed.startsWith('"""') && trimmed.endsWith('"""')) {
    return <span className="tok-doc">{line}</span>;
  }

  const tokens = line.split(/("[^"]*"|f"[^"]*"|\b[A-Za-z_][A-Za-z0-9_]*\b)/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('"') || tok.startsWith('f"')) {
      return (
        <span key={i} className="tok-string">
          {tok}
        </span>
      );
    }
    if (KEYWORDS.has(tok)) {
      return (
        <span key={i} className="tok-kw">
          {tok}
        </span>
      );
    }
    if (TYPES.has(tok)) {
      return (
        <span key={i} className="tok-type">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
};
