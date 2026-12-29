import { CheckResultItem } from './types';

const FORMULA_PREFIXES = new Set(['=', '+', '-', '@']);

/**
 * Neutralises cells starting with =, +, -, or @ to prevent CSV formula injection.
 */
export function neutralizeCsvCell(value: string): string {
  if (value.length > 0 && FORMULA_PREFIXES.has(value[0] ?? '')) {
    return `'${value}`;
  }
  return value;
}

export function escapeCsvField(value: string): string {
  const safe = neutralizeCsvCell(value);
  if (safe.includes('"') || safe.includes(',') || safe.includes('\n') || safe.includes('\r')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Exports every row (including duplicates and invalid entries) to a safe CSV string.
 */
export function exportResultsToCsv(items: CheckResultItem[]): string {
  const headers = [
    'Line',
    'Input',
    'Normalized',
    'Kind',
    'Status',
    'State',
    'Year',
    'Company Type',
    'Diagnostics',
    'Suggested Fix',
  ];

  const rows: string[] = [headers.map(escapeCsvField).join(',')];

  for (const item of items) {
    const state = item.decodedCin ? `${item.decodedCin.state.code} (${item.decodedCin.state.name})` : '';
    const year = item.decodedCin ? item.decodedCin.year : '';
    const companyType = item.decodedCin
      ? `${item.decodedCin.companyType.code} (${item.decodedCin.companyType.label})`
      : '';
    const diagnostics = item.issues.map((i) => i.message).join(' | ');
    const suggested = item.suggestion ? item.suggestion.suggested : '';

    const statusLabel = item.isFormatValid
      ? item.status === 'warning'
        ? 'Format valid (Warning)'
        : 'Format valid'
      : 'Invalid';

    const row = [
      String(item.lineNumber),
      item.raw,
      item.normalized,
      item.kind,
      statusLabel,
      state,
      year,
      companyType,
      diagnostics,
      suggested,
    ];

    rows.push(row.map(escapeCsvField).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Returns format-valid entries once each (deduplicated), including those with warnings.
 */
export function copyValidEntries(items: CheckResultItem[]): string {
  const seen = new Set<string>();
  const valid: string[] = [];

  for (const item of items) {
    if (item.isFormatValid && !seen.has(item.normalized)) {
      seen.add(item.normalized);
      valid.push(item.normalized);
    }
  }

  return valid.join('\n');
}
