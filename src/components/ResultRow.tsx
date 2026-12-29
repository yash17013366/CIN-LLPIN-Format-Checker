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
  const cinBoxes = item.decodedCin
    ? [
        { title: 'Listing status', value: item.decodedCin.listing.code },
        { title: 'Industry code', value: item.decodedCin.industryCode },
        { title: 'State', value: item.decodedCin.state.code },
        { title: 'Incorporated', value: item.decodedCin.year },
        { title: 'Company type', value: item.decodedCin.companyType.code },
        { title: 'Registration no.', value: item.decodedCin.registrationNumber },
      ]
    : null;

  const llpinBoxes = item.decodedLlpin
    ? [
        { title: 'Prefix', value: item.decodedLlpin.prefix },
        { title: 'Separator', value: '-' },
        { title: 'Registration no.', value: item.decodedLlpin.number },
      ]
    : null;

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
        {cinBoxes && (
          <>
            <div className="app-segment-boxes">
              {cinBoxes.map((box, idx) => (
                <span
                  key={idx}
                  className="app-segment-box app-segment-box--compact"
                  title={box.title}
                >
                  {box.value}
                </span>
              ))}
            </div>
            <div className="app-decoded-pills">
              <span className="fs-chip">{item.decodedCin!.listing.label}</span>
              <span className="fs-chip">
                {item.decodedCin!.state.name} ({item.decodedCin!.state.code})
              </span>
              <span className="fs-chip">Year {item.decodedCin!.year}</span>
              <span className="fs-chip">{item.decodedCin!.companyType.label}</span>
            </div>
          </>
        )}

        {llpinBoxes && (
          <>
            <div className="app-segment-boxes">
              {llpinBoxes.map((box, idx) => (
                <span
                  key={idx}
                  className="app-segment-box app-segment-box--compact"
                  title={box.title}
                >
                  {box.value}
                </span>
              ))}
            </div>
            <div className="app-decoded-pills">
              <span className="fs-chip">LLPIN (no state or year encoded)</span>
            </div>
          </>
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
