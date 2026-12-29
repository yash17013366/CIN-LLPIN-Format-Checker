import { describe, expect, it } from 'vitest';
import { validateBatch } from '../validator';

describe('validateBatch', () => {
  it('Case 32: flags duplicate entries with first occurrence line number', () => {
    const res = validateBatch(
      ['U74999MH2020PTC123456', 'AAA-1234', '  u74999mh2020ptc123456 '].join('\n'),
      { currentYear: 2026 },
    );
    expect(res.items[0]?.status).toBe('valid');
    expect(res.items[2]?.status).toBe('warning');
    expect(res.items[2]?.duplicateOfLine).toBe(1);
    expect(res.items[2]?.issues[0]?.code).toBe('DUPLICATE_ENTRY');
    expect(res.summary.duplicateCount).toBe(1);
  });

  it('Case 33: handles empty and whitespace-only input cleanly', () => {
    for (const input of ['', '\n  \n\t\n']) {
      const res = validateBatch(input, { currentYear: 2026 });
      expect(res.items).toEqual([]);
      expect(res.summary.nonBlankCount).toBe(0);
    }
  });

  it('Case 34: accurately validates a 5,000-line batch', () => {
    const lines: string[] = [];
    for (let i = 0; i < 5000; i++) {
      const reg = String(i).padStart(6, '0');
      lines.push(`U74999MH2020PTC${reg}`);
    }
    const res = validateBatch(lines.join('\n'), { currentYear: 2026 });
    expect(res.summary.nonBlankCount).toBe(5000);
    expect(res.summary.validCount).toBe(5000);
    expect(res.summary.invalidCount).toBe(0);
    expect(res.items).toHaveLength(5000);
  });
});
