import { useEffect, useRef, useState } from 'react';
import { CheckResultItem } from '../core/types';
import { ResultRow } from './ResultRow';

interface ResultsListProps {
  items: CheckResultItem[];
  activeItemId: string | null;
  onSelectItem: (item: CheckResultItem) => void;
  onApplyFix: (item: CheckResultItem) => void;
  onResetFilters: () => void;
}

const ROW_ESTIMATE = 96;
const OVERSCAN = 8;

export function ResultsList({
  items,
  activeItemId,
  onSelectItem,
  onApplyFix,
  onResetFilters,
}: ResultsListProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(560);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setViewportHeight(el.clientHeight || 560);
    const ro = new ResizeObserver(() => {
      setViewportHeight(el.clientHeight || 560);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (scrollerRef.current && scrollTop > items.length * ROW_ESTIMATE) {
      scrollerRef.current.scrollTop = 0;
      setScrollTop(0);
    }
  }, [items.length, scrollTop]);

  // Scroll active item into view when cursor moves in the input pane
  useEffect(() => {
    if (!activeItemId || !scrollerRef.current) return;
    const idx = items.findIndex((it) => it.id === activeItemId);
    if (idx === -1) return;
    const el = scrollerRef.current;
    const itemTop = idx * ROW_ESTIMATE;
    const itemBottom = itemTop + ROW_ESTIMATE;
    if (itemTop < el.scrollTop) {
      el.scrollTop = itemTop;
    } else if (itemBottom > el.scrollTop + el.clientHeight) {
      el.scrollTop = Math.max(0, itemBottom - el.clientHeight);
    }
  }, [activeItemId, items]);

  if (items.length === 0) {
    return (
      <div className="fs-card app-empty-filter">
        <p style={{ margin: 0 }}>No entries match the current filter or search.</p>
        <button type="button" className="fs-btn fs-btn--secondary" onClick={onResetFilters}>
          Show all entries
        </button>
      </div>
    );
  }

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_ESTIMATE) - OVERSCAN);
  const visibleCount = Math.ceil(viewportHeight / ROW_ESTIMATE) + OVERSCAN * 2;
  const endIndex = Math.min(items.length, startIndex + visibleCount);

  const topPad = startIndex * ROW_ESTIMATE;
  const bottomPad = Math.max(0, (items.length - endIndex) * ROW_ESTIMATE);

  return (
    <section className="fs-card app-results-card" aria-label="Validation results">
      <div
        ref={scrollerRef}
        className="app-virtual-viewport"
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        <div style={{ paddingTop: topPad, paddingBottom: bottomPad }}>
          {items.slice(startIndex, endIndex).map((item) => (
            <ResultRow
              key={item.id}
              item={item}
              isActive={item.id === activeItemId}
              onSelect={onSelectItem}
              onApplyFix={onApplyFix}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
