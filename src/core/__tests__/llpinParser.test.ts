import { describe, expect, it } from 'vitest';
import { parseLlpin } from '../llpinParser';

describe('parseLlpin', () => {
  it('Case 9: validates standard LLPIN with no state or year inferred', () => {
    const res = parseLlpin('AAA-1234');
    expect(res.isFormatValid).toBe(true);
    expect(res.decoded).toEqual({ prefix: 'AAA', number: '1234' });
    expect('state' in (res.decoded ?? {})).toBe(false);
    expect('year' in (res.decoded ?? {})).toBe(false);
  });

  it('Case 10: validates LLPIN with leading zeros', () => {
    const res = parseLlpin('AAB-0001');
    expect(res.isFormatValid).toBe(true);
    expect(res.decoded).toEqual({ prefix: 'AAB', number: '0001' });
  });

  it('Case 21: flags missing hyphen at position 4', () => {
    const missing = parseLlpin('AAA1234');
    expect(missing.isFormatValid).toBe(false);
    expect(missing.issues[0]).toMatchObject({
      startPos: 4,
      endPos: 4,
      code: 'MISSING_LLPIN_HYPHEN',
    });
  });

  it('Case 22: flags wrong separator (/ or _) at position 4', () => {
    for (const bad of ['AAA/1234', 'AAA_1234']) {
      const res = parseLlpin(bad);
      expect(res.isFormatValid).toBe(false);
      expect(res.issues[0]).toMatchObject({
        startPos: 4,
        endPos: 4,
        code: 'MISSING_LLPIN_HYPHEN',
      });
    }
  });

  it('Case 23: flags digit in LLPIN prefix with exact position', () => {
    const res = parseLlpin('A1A-1234');
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({
      startPos: 2,
      endPos: 2,
      code: 'INVALID_LLPIN_PREFIX',
    });
  });

  it('Case 24: flags letter in LLPIN number with exact position', () => {
    const res = parseLlpin('AAA-12A4');
    expect(res.isFormatValid).toBe(false);
    expect(res.issues[0]).toMatchObject({
      startPos: 7,
      endPos: 7,
      code: 'INVALID_LLPIN_NUMBER',
    });
  });

  it('Case 25: flags wrong LLPIN length', () => {
    expect(parseLlpin('AA-1234').issues[0]?.code).toBe('INVALID_LENGTH');
    expect(parseLlpin('AAA-12345').issues[0]?.code).toBe('INVALID_LENGTH');
  });
});
