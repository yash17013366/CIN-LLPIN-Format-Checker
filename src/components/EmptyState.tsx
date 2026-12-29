interface EmptyStateProps {
  onLoadSample: () => void;
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section className="app-empty-grid" aria-label="Format guide">
      <div className="fs-card">
        <h2 className="app-cheatsheet-title">CIN Format (21 characters)</h2>
        <code className="app-cheatsheet-code">U 74999 MH 2020 PTC 123456</code>
        <ul className="app-cheatsheet-list">
          <li>
            <strong>Pos 1:</strong> Listing status (<code>L</code> Listed or <code>U</code> Unlisted)
          </li>
          <li>
            <strong>Pos 2–6:</strong> 5-digit NIC industry code
          </li>
          <li>
            <strong>Pos 7–8:</strong> 2-letter State / RoC code (e.g. <code>MH</code>, <code>DL</code>, <code>KA</code>)
          </li>
          <li>
            <strong>Pos 9–12:</strong> 4-digit incorporation year (1850–present)
          </li>
          <li>
            <strong>Pos 13–15:</strong> Company type (<code>PTC</code>, <code>PLC</code>, <code>OPC</code>, <code>NPL</code>, etc.)
          </li>
          <li>
            <strong>Pos 16–21:</strong> 6-digit RoC registration number
          </li>
        </ul>
      </div>

      <div className="fs-card">
        <h2 className="app-cheatsheet-title">LLPIN Format (8 characters)</h2>
        <code className="app-cheatsheet-code">AAA - 1234</code>
        <ul className="app-cheatsheet-list">
          <li>
            <strong>Pos 1–3:</strong> 3 uppercase letters (<code>A–Z</code>)
          </li>
          <li>
            <strong>Pos 4:</strong> Hyphen (<code>-</code>)
          </li>
          <li>
            <strong>Pos 5–8:</strong> 4 digits (<code>0–9</code>)
          </li>
          <li>
            LLPINs do not encode state or incorporation year.
          </li>
          <li>
            This tool checks format structure only, never whether a company exists on MCA.
          </li>
        </ul>
        <div>
          <button
            type="button"
            className="fs-btn fs-btn--soft"
            onClick={onLoadSample}
          >
            Load sample batch
          </button>
        </div>
      </div>
    </section>
  );
}
