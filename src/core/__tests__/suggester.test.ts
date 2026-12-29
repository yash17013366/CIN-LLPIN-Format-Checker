import { describe, expect, it } from 'vitest';
import { suggestFix } from '../suggester';

const YEAR = 2026;

describe('suggestFix', () => {
  it('Case 21 (fix): suggests inserting missing hyphen in LLPIN', () => {
    const fix = suggestFix('AAA1234', YEAR);
    expect(fix?.suggested).toBe('AAA-1234');
    expect(fix?.fixesApplied).toContain('MISSING_HYPHEN');
  });

  it('Case 26: suggests O -> 0 in numeric CIN positions', () => {
    const fix = suggestFix('U74999MH2O2OPTC123456', YEAR);
    expect(fix?.suggested).toBe('U74999MH2020PTC123456');
    expect(fix?.fixesApplied).toContain('O_TO_ZERO');
  });

  it('Case 27: suggests 0 -> O in letter CIN positions', () => {
    const fix = suggestFix('U74999MH20200PC123456', YEAR);
    expect(fix?.suggested).toBe('U74999MH2020OPC123456');
    expect(fix?.fixesApplied).toContain('ZERO_TO_O');
  });

  it('Case 28: suggests O -> 0 in LLPIN number', () => {
    const fix = suggestFix('AAA-12O4', YEAR);
    expect(fix?.suggested).toBe('AAA-1204');
    expect(fix?.fixesApplied).toContain('O_TO_ZERO');
  });

  it('Case 29: suggests removing stray internal spaces in CIN and LLPIN', () => {
    expect(suggestFix('U74999 MH 2020 PTC 123456', YEAR)?.suggested).toBe(
      'U74999MH2020PTC123456',
    );
    expect(suggestFix('AAA - 1234', YEAR)?.suggested).toBe('AAA-1234');
  });

  it('does NOT suggest I/l -> 1 and does NOT suggest if fixed value fails validation', () => {
    expect(suggestFix('U74I99MH2020PTC123456', YEAR)).toBeNull();
    expect(suggestFix('U74999XX2O20PTC123456', YEAR)).toBeNull();
  });
});
