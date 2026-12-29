import { CheckResultItem } from '../core/types';
import { TokenHighlight } from './TokenHighlight';

interface ResultRowProps {
  item: CheckResultItem;
  isActive: boolean;
  onSelect: (item: CheckResultItem) => void;
  onApplyFix: (item: CheckResultItem) => void;
}

function StatusChip({ item }: { item: CheckResultItem }) {
  if (!item.isFormatValid) {
    return <span className="fs-chip fs-chip--error">Invalid</span>;
  }
  if (item.status === 'warning') {
    return <span className="fs-chip fs-chip--warning">Format valid · Warning</span>;
  }
  return <span className="fs-chip fs-chip--success">Format valid</span>;
}

export function ResultRow({ item, isActive, onSelect, onApplyFix }: ResultRowProps) {
  return (
    <article
      className={`app-result-row ${isActive ? 'app-result-row--active' : ''}`}
      onClick={() => onSelect(item)}
      aria-current={isActive ? 'true' : undefined}
    >
      <div className="app-result-row__top">
        <div className="app-result-row__left">
          <span className="app-line-num">#{item.lineNumber}</span>
          <TokenHighlight token={item.normalized} issues={item.issues} />
          <span className="fs-chip">{item.kind}</span>
        </div>

        <div className="app-result-row__right">
          <StatusChip item={item} />
          {item.suggestion && (
            <button
              type="button"
              className="fs-btn fs-btn--soft fs-btn--compact"
              onClick={(e) => {
                e.stopPropagation();
                onApplyFix(item);
              }}
              title={item.suggestion.reason}
            >
              Apply fix: {item.suggestion.suggested}
            </button>
          )}
        </div>
      </div>

      <div className="app-details-list">
        {item.decodedCin && (
          <div className="app-decoded-pills">
            <span className="fs-chip">{item.decodedCin.listing.label}</span>
            <span className="fs-chip">
              {item.decodedCin.state.code} · {item.decodedCin.state.name}
            </span>
            <span className="fs-chip">{item.decodedCin.year}</span>
            <span className="fs-chip">
              {item.decodedCin.companyType.code} · {item.decodedCin.companyType.label}
            </span>
          </div>
        )}
        {item.decodedLlpin && (
          <div className="app-decoded-pills">
            <span className="fs-chip">LLPIN (no state or year encoded)</span>
          </div>
        )}
        {item.issues.map((issue, idx) => (
          <p
            key={idx}
            className={`app-issue-text ${
              issue.severity === 'error' ? 'app-issue-text--error' : 'app-issue-text--warning'
            }`}
          >
            {issue.message}
          </p>
        ))}
      </div>
    </article>
  );
}
