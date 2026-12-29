import { PositionIssue } from '../core/types';

interface TokenHighlightProps {
  token: string;
  issues: PositionIssue[];
}

/**
 * Renders an identifier token with exact character-level highlights
 * for any error or warning positions reported by src/core.
 */
export function TokenHighlight({ token, issues }: TokenHighlightProps) {
  if (issues.length === 0 || token.length === 0) {
    return <span className="app-token">{token}</span>;
  }

  const charSeverity: Array<'none' | 'warning' | 'error'> = new Array(token.length).fill('none');

  for (const issue of issues) {
    if (issue.code === 'DUPLICATE_ENTRY' || issue.code === 'INVALID_LENGTH') {
      continue;
    }
    const start = Math.max(0, issue.startPos - 1);
    const end = Math.min(token.length - 1, issue.endPos - 1);
    for (let i = start; i <= end; i++) {
      if (issue.severity === 'error') {
        charSeverity[i] = 'error';
      } else if (charSeverity[i] === 'none') {
        charSeverity[i] = 'warning';
      }
    }
  }

  const hasLengthError = issues.some((i) => i.code === 'INVALID_LENGTH');
  if (hasLengthError && charSeverity.every((s) => s === 'none')) {
    return (
      <span className="app-token">
        <span className="app-token-char--error">{token}</span>
      </span>
    );
  }

  return (
    <span className="app-token" aria-label={token}>
      {token.split('').map((ch, idx) => {
        const sev = charSeverity[idx];
        if (sev === 'error') {
          return (
            <span key={idx} className="app-token-char--error">
              {ch}
            </span>
          );
        }
        if (sev === 'warning') {
          return (
            <span key={idx} className="app-token-char--warning">
              {ch}
            </span>
          );
        }
        return <span key={idx}>{ch}</span>;
      })}
    </span>
  );
}
