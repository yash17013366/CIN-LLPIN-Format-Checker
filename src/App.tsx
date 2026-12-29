import { useEffect, useMemo, useRef, useState } from 'react';
import { copyValidEntries, exportResultsToCsv } from './core/csvExport';
import { CheckResultItem } from './core/types';
import { validateBatch } from './core/validator';
import { EmptyState } from './components/EmptyState';
import { ResultsList } from './components/ResultsList';

type FilterMode = 'all' | 'valid' | 'warning' | 'invalid';

const LINE_HEIGHT_PX = 21;

const SAMPLE_BATCH = [
  'U74999MH2020PTC123456',
  'L17110MH1973PLC019786',
  'AAA-1234',
  'U85300DL2018NPL123456',
  'L74999MH2020PTC123456',
  'U74999DC2025PTC123456',
  'U74999MH2O2OPTC123456',
  'AAA1234',
  'U74999XX2020PTC123456',
  '  u74999mh2020ptc123456 ',
].join('\n');

export function App() {
  const [rawInput, setRawInput] = useState('');
  const [debouncedInput, setDebouncedInput] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const gutterRef = useRef<HTMLPreElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const lineCount = useMemo(
    () => (rawInput ? rawInput.split('\n').length : 3),
    [rawInput],
  );

  const gutterText = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1).join('\n'),
    [lineCount],
  );

  const gutterWidthPx = useMemo(() => {
    const digits = String(lineCount).length;
    return Math.max(44, digits * 9 + 20);
  }, [lineCount]);

  const syncGutterScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => syncGutterScroll());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    syncGutterScroll();
  }, [rawInput]);

  // Debounced live checking: faster for small inputs, gentler for 5,000+ lines
  useEffect(() => {
    const delay = rawInput.length > 4000 ? 180 : 60;
    const timer = window.setTimeout(() => {
      setDebouncedInput(rawInput);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [rawInput]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const batchResult = useMemo(() => validateBatch(debouncedInput), [debouncedInput]);
  const { items, summary } = batchResult;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    return items.filter((item) => {
      if (filter === 'valid' && item.status !== 'valid') return false;
      if (filter === 'warning' && item.status !== 'warning') return false;
      if (filter === 'invalid' && item.status !== 'invalid') return false;
      if (q && !item.normalized.includes(q) && !String(item.lineNumber).includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, filter, searchQuery]);

  const fixableItems = useMemo(
    () => items.filter((item) => item.suggestion !== null),
    [items],
  );

  // Update highlighted result when the user moves the cursor in the input
  const updateActiveFromCursor = () => {
    const el = textareaRef.current;
    if (!el || items.length === 0) {
      setActiveItemId(null);
      return;
    }
    const pos = el.selectionStart ?? 0;
    const exact = items.find((it) => pos >= it.startOffset && pos <= it.endOffset);
    if (exact) {
      setActiveItemId(exact.id);
      return;
    }
    const lineNum = rawInput.slice(0, pos).split('\n').length;
    const onLine = items.find((it) => it.lineNumber === lineNum);
    setActiveItemId(onLine ? onLine.id : null);
  };

  // Clicking a result selects that exact entry in the input and scrolls to it
  const handleSelectResult = (item: CheckResultItem) => {
    setActiveItemId(item.id);
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(item.startOffset, item.endOffset);
    const targetTop = Math.max(
      0,
      (item.lineNumber - 1) * LINE_HEIGHT_PX - el.clientHeight / 3,
    );
    el.scrollTop = targetTop;
    syncGutterScroll();
  };

  const handleLoadSample = () => {
    setRawInput(SAMPLE_BATCH);
    setDebouncedInput(SAMPLE_BATCH);
    setFilter('all');
    setSearchQuery('');
    setActiveItemId(null);
  };

  const handleClear = () => {
    setRawInput('');
    setDebouncedInput('');
    setFilter('all');
    setSearchQuery('');
    setActiveItemId(null);
  };

  const handleApplyFix = (target: CheckResultItem) => {
    if (!target.suggestion) return;
    const next =
      rawInput.slice(0, target.startOffset) +
      target.suggestion.suggested +
      rawInput.slice(target.endOffset);
    setRawInput(next);
    setDebouncedInput(next);
    setToast(`Fixed line ${target.lineNumber}: ${target.suggestion.suggested}`);
  };

  const handleApplyAllFixes = () => {
    if (fixableItems.length === 0) return;
    const sorted = [...fixableItems].sort((a, b) => b.startOffset - a.startOffset);
    let next = rawInput;
    for (const item of sorted) {
      if (!item.suggestion) continue;
      next =
        next.slice(0, item.startOffset) +
        item.suggestion.suggested +
        next.slice(item.endOffset);
    }
    setRawInput(next);
    setDebouncedInput(next);
    setToast(`Applied ${sorted.length} fix${sorted.length === 1 ? '' : 'es'}`);
  };

  const handleCopyValid = async () => {
    const text = copyValidEntries(items);
    if (!text) {
      setToast('No format-valid entries to copy');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      const count = text.split('\n').length;
      setToast(`Copied ${count} unique format-valid entr${count === 1 ? 'y' : 'ies'}`);
    } catch {
      setToast('Clipboard permission blocked');
    }
  };

  const handleExportCsv = () => {
    if (items.length === 0) return;
    const csv = exportResultsToCsv(items);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cin-llpin-check.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${items.length} row${items.length === 1 ? '' : 's'} to CSV`);
  };

  return (
    <div className="app-shell">
      <header className="fs-header">
        <div className="fs-header__bar" style={{ maxWidth: '1440px' }}>
          <div className="app-brand">
            <span className="app-brand__mark" aria-hidden="true">
              FS
            </span>
            <span>FileSure</span>
          </div>
          <span className="app-header__subtitle">Bulk CIN / LLPIN Format Checker</span>
          <div className="fs-header__right">
            <span className="fs-chip fs-chip--brand">100% Client-Side</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="app-intro">
          <h1 className="app-intro__title">Bulk CIN &amp; LLPIN Format Checker</h1>
          <p className="app-intro__desc">
            Checked locally in your browser. Pasted data never leaves this device.
          </p>
        </div>

        <div className="app-workspace">
          {/* Left Pane: Input */}
          <div className="app-pane">
            <section className="fs-card app-input-card" aria-label="Paste identifiers">
              <div className="app-input-header">
                <label htmlFor="bulk-input" className="app-input-label">
                  Paste CINs or LLPINs
                </label>
                <div className="app-input-actions">
                  <button
                    type="button"
                    className="fs-btn fs-btn--soft fs-btn--compact"
                    onClick={handleLoadSample}
                  >
                    Load sample
                  </button>
                  <button
                    type="button"
                    className="fs-btn fs-btn--ghost fs-btn--compact"
                    onClick={handleClear}
                    disabled={rawInput.length === 0}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="app-editor">
                <pre
                  ref={gutterRef}
                  className="app-gutter"
                  style={{ minWidth: `${gutterWidthPx}px` }}
                  aria-hidden="true"
                >
                  {gutterText}
                </pre>
                <textarea
                  ref={textareaRef}
                  id="bulk-input"
                  className="app-textarea"
                  value={rawInput}
                  onChange={(e) => {
                    setRawInput(e.target.value);
                  }}
                  onScroll={syncGutterScroll}
                  onClick={updateActiveFromCursor}
                  onKeyUp={updateActiveFromCursor}
                  wrap="off"
                  placeholder={
                    'U74999MH2020PTC123456\nAAA-1234\nL17110MH1973PLC019786'
                  }
                  spellCheck={false}
                  autoCapitalize="characters"
                  autoComplete="off"
                />
              </div>

              <div className="app-input-footer">
                <span>Checks format structure only; does not verify MCA existence.</span>
                <span>
                  {summary.nonBlankCount.toLocaleString()} entr
                  {summary.nonBlankCount === 1 ? 'y' : 'ies'}
                  {summary.blankLinesSkipped > 0
                    ? ` · ${summary.blankLinesSkipped} blank skipped`
                    : ''}
                </span>
              </div>
            </section>
          </div>

          {/* Right Pane: Fixed Controls + Scrollable Results */}
          <div className="app-pane app-results-pane">
            {summary.nonBlankCount === 0 ? (
              <EmptyState onLoadSample={handleLoadSample} />
            ) : (
              <>
                <section className="fs-band app-summary-band" aria-label="Summary and filters">
                  <div className="app-filter-chips" role="tablist" aria-label="Filter results">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filter === 'all'}
                      className={`fs-chip app-filter-btn ${
                        filter === 'all' ? 'app-filter-btn--active' : ''
                      }`}
                      onClick={() => setFilter('all')}
                    >
                      All ({summary.nonBlankCount.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filter === 'valid'}
                      className={`fs-chip fs-chip--success app-filter-btn ${
                        filter === 'valid' ? 'app-filter-btn--active' : ''
                      }`}
                      onClick={() => setFilter('valid')}
                    >
                      Format valid ({summary.validCount.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filter === 'warning'}
                      className={`fs-chip fs-chip--warning app-filter-btn ${
                        filter === 'warning' ? 'app-filter-btn--active' : ''
                      }`}
                      onClick={() => setFilter('warning')}
                    >
                      Warnings ({summary.warningCount.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filter === 'invalid'}
                      className={`fs-chip fs-chip--error app-filter-btn ${
                        filter === 'invalid' ? 'app-filter-btn--active' : ''
                      }`}
                      onClick={() => setFilter('invalid')}
                    >
                      Invalid ({summary.invalidCount.toLocaleString()})
                    </button>
                  </div>

                  <div className="app-toolbar-actions">
                    <input
                      type="search"
                      className="fs-field app-search-field"
                      placeholder="Search line or number..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search results"
                    />
                    {fixableItems.length > 0 && (
                      <button
                        type="button"
                        className="fs-btn fs-btn--soft fs-btn--compact"
                        onClick={handleApplyAllFixes}
                      >
                        Apply all fixes ({fixableItems.length})
                      </button>
                    )}
                    <button
                      type="button"
                      className="fs-btn fs-btn--secondary fs-btn--compact"
                      onClick={handleCopyValid}
                    >
                      Copy valid
                    </button>
                    <button
                      type="button"
                      className="fs-btn fs-btn--primary fs-btn--compact"
                      onClick={handleExportCsv}
                    >
                      Export CSV
                    </button>
                  </div>
                </section>

                <ResultsList
                  items={filteredItems}
                  activeItemId={activeItemId}
                  onSelectItem={handleSelectResult}
                  onApplyFix={handleApplyFix}
                  onResetFilters={() => {
                    setFilter('all');
                    setSearchQuery('');
                  }}
                />
              </>
            )}
          </div>
        </div>
      </main>

      {toast && (
        <div className="app-toast-wrap" role="status" aria-live="polite">
          <div className="fs-toast">{toast}</div>
        </div>
      )}
    </div>
  );
}
