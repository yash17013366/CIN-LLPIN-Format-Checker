const CIN_SEGMENTS = ['L', '17110', 'MH', '1973', 'PLC', '019786'];
const CIN_ROWS = [
  { label: 'Listing status', value: 'Listed' },
  { label: 'Industry code', value: '17110' },
  { label: 'State', value: 'Maharashtra' },
  { label: 'Incorporated', value: '1973' },
  { label: 'Company type', value: 'Public Limited Company' },
  { label: 'Registration no.', value: '019786' },
];

const LLPIN_SEGMENTS = ['AAA', '-', '1234'];
const LLPIN_ROWS = [
  { label: 'Prefix', value: 'AAA (3 letters)' },
  { label: 'Separator', value: '-' },
  { label: 'Registration no.', value: '1234 (4 digits)' },
];

export function EmptyState() {
  return (
    <section className="app-empty-grid" aria-label="Format breakdown">
      <div className="fs-card app-breakdown-card">
        <div className="app-breakdown-header">
          <h2 className="app-breakdown-title">CIN Format breakdown</h2>
        </div>

        <div className="app-segment-boxes" aria-label="CIN segments">
          {CIN_SEGMENTS.map((seg, idx) => (
            <span key={idx} className="app-segment-box">
              {seg}
            </span>
          ))}
        </div>

        <div className="app-breakdown-rows">
          {CIN_ROWS.map((row) => (
            <div key={row.label} className="app-breakdown-row">
              <span className="app-breakdown-label">
                <span className="app-breakdown-dot" aria-hidden="true" />
                {row.label}
              </span>
              <span className="app-breakdown-value">{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="fs-card app-breakdown-card">
        <div className="app-breakdown-header">
          <h2 className="app-breakdown-title">LLPIN Format breakdown</h2>
        </div>

        <div className="app-segment-boxes" aria-label="LLPIN segments">
          {LLPIN_SEGMENTS.map((seg, idx) => (
            <span key={idx} className="app-segment-box">
              {seg}
            </span>
          ))}
        </div>

        <div className="app-breakdown-rows">
          {LLPIN_ROWS.map((row) => (
            <div key={row.label} className="app-breakdown-row">
              <span className="app-breakdown-label">
                <span className="app-breakdown-dot" aria-hidden="true" />
                {row.label}
              </span>
              <span className="app-breakdown-value">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="app-breakdown-footer">
          <span className="app-breakdown-note">
            LLPINs do not encode state or incorporation year.
          </span>
        </div>
      </div>
    </section>
  );
}
