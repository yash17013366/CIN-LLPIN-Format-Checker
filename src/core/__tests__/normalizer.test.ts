import { describe, expect, it } from 'vitest';
import { normalizeInput } from '../normalizer';

describe('normalizeInput', () => {
  it('Case 11: trims outer whitespace and uppercases CIN and LLPIN', () => {
    const res = normalizeInput('  u74999mh2020ptc123456  \n  aaa-1234  ');
    expect(res.entries.map((e) => e.normalized)).toEqual([
      'U74999MH2020PTC123456',
      'AAA-1234',
    ]);
  });

  it('Case 12: skips blank lines while preserving 1-based source line numbers', () => {
    const res = normalizeInput('\n  u74999mh2020ptc123456  \n\n  aaa-1234  ');
    expect(res.blankLinesSkipped).toBe(2);
    expect(res.totalLines).toBe(4);
    expect(res.entries.map((e) => ({ lineNumber: e.lineNumber, normalized: e.normalized }))).toEqual([
      { lineNumber: 2, normalized: 'U74999MH2020PTC123456' },
      { lineNumber: 4, normalized: 'AAA-1234' },
    ]);
  });

  it('Case 39: splits messy paste on newlines, commas, semicolons, tabs; strips quotes; keeps internal spaces', () => {
    const input = `"U74999MH2020PTC123456", 'AAA-1234';U72900KA2019OPC123456\tU74999 MH 2020 PTC 123456`;
    const res = normalizeInput(input);
    expect(res.entries.map((e) => e.normalized)).toEqual([
      'U74999MH2020PTC123456',
      'AAA-1234',
      'U72900KA2019OPC123456',
      'U74999 MH 2020 PTC 123456',
    ]);
  });
});
