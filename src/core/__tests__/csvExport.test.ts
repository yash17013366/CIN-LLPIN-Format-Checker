import { describe, expect, it } from 'vitest';
import { copyValidEntries, exportResultsToCsv, neutralizeCsvCell } from '../csvExport';
import { validateBatch } from '../validator';

describe('csvExport', () => {
  it('40. neutralises cells starting with =, +, -, or @', () => {
    expect(neutralizeCsvCell("=CMD|'/C calc'!A0")).toBe("'=CMD|'/C calc'!A0");
    expect(neutralizeCsvCell('+1234')).toBe("'+1234");
    expect(neutralizeCsvCell('-1234')).toBe("'-1234");
    expect(neutralizeCsvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(neutralizeCsvCell('U74999MH2020PTC123456')).toBe('U74999MH2020PTC123456');
  });

  it('includes every row in CSV export (duplicates and invalid) and neutralises formulas', () => {
    const batch = validateBatch(
      ['U74999MH2020PTC123456', 'U74999MH2020PTC123456', '=HYPERLINK("bad")'].join('\n'),
      { currentYear: 2026 },
    );
    const csv = exportResultsToCsv(batch.items);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(4); // header + 3 rows
    expect(lines[3]).toContain("'=HYPERLINK");
  });

  it('copyValidEntries copies format-valid entries once each, including warnings', () => {
    const batch = validateBatch(
      [
        'U74999MH2020PTC123456',
        'U74999MH2020PTC123456', // duplicate
        'L74999MH2020PTC123456', // warning (contradiction)
        'INVALID',
      ].join('\n'),
      { currentYear: 2026 },
    );
    expect(copyValidEntries(batch.items)).toBe(
      ['U74999MH2020PTC123456', 'L74999MH2020PTC123456'].join('\n'),
    );
  });
});
