import { parseCin } from './cinParser';
import { parseLlpin } from './llpinParser';
import { normalizeInput } from './normalizer';
import { suggestFix } from './suggester';
import {
  BatchCheckResult,
  BatchSummary,
  CheckResultItem,
  IdentifierKind,
  PositionIssue,
  ValidateOptions,
} from './types';

function detectKind(token: string): IdentifierKind {
  if (token.length === 8) return 'LLPIN';
  if (token.length === 7 && /^[A-Z0]{3}[0-9O]{4}$/.test(token)) return 'LLPIN';
  if (token.length === 21) return 'CIN';

  const compact = token.replace(/\s+/g, '');
  if (compact.length === 8 && (compact[3] === '-' || /^[A-Z0]{3}[^A-Z0-9]?[0-9O]{4}$/.test(compact))) {
    return 'LLPIN';
  }
  if (compact.length === 7 && /^[A-Z0]{3}[0-9O]{4}$/.test(compact)) {
    return 'LLPIN';
  }
  if (compact.length === 21) {
    return 'CIN';
  }
  return 'UNKNOWN';
}

export function validateBatch(input: string, options: ValidateOptions = {}): BatchCheckResult {
  const currentYear = options.currentYear ?? new Date().getFullYear();
  const { entries, totalLines, blankLinesSkipped } = normalizeInput(input);

  const items: CheckResultItem[] = [];
  const seenNormalized = new Map<string, number>();

  let validCount = 0;
  let warningCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;
  let cinCount = 0;
  let llpinCount = 0;

  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx]!;
    const kind = detectKind(entry.normalized);

    let isFormatValid = false;
    let issues: PositionIssue[] = [];
    let decodedCin = null;
    let decodedLlpin = null;

    if (kind === 'LLPIN') {
      const parsed = parseLlpin(entry.normalized);
      isFormatValid = parsed.isFormatValid;
      issues = [...parsed.issues];
      decodedLlpin = parsed.decoded;
      if (isFormatValid) llpinCount++;
    } else if (kind === 'CIN') {
      const parsed = parseCin(entry.normalized, currentYear);
      isFormatValid = parsed.isFormatValid;
      issues = [...parsed.issues];
      decodedCin = parsed.decoded;
      if (isFormatValid) cinCount++;
    } else {
      issues = [
        {
          startPos: 1,
          endPos: Math.max(1, entry.normalized.length),
          field: 'Length',
          message: `Expected 21-char CIN or 8-char LLPIN (AAA-1234), found ${entry.normalized.length} characters`,
          severity: 'error',
          code: 'INVALID_LENGTH',
        },
      ];
    }

    let duplicateOfLine: number | null = null;
    if (isFormatValid) {
      const firstLine = seenNormalized.get(entry.normalized);
      if (firstLine !== undefined) {
        duplicateOfLine = firstLine;
        duplicateCount++;
        issues.push({
          startPos: 1,
          endPos: entry.normalized.length,
          field: 'Duplicate',
          message: `Duplicate of line ${firstLine}`,
          severity: 'warning',
          code: 'DUPLICATE_ENTRY',
        });
      } else {
        seenNormalized.set(entry.normalized, entry.lineNumber);
      }
    }

    const suggestion = isFormatValid ? null : suggestFix(entry.normalized, currentYear);

    let status: CheckResultItem['status'];
    if (!isFormatValid) {
      status = 'invalid';
      invalidCount++;
    } else if (issues.some((i) => i.severity === 'warning')) {
      status = 'warning';
      warningCount++;
    } else {
      status = 'valid';
      validCount++;
    }

    items.push({
      id: `${entry.lineNumber}-${idx}`,
      lineNumber: entry.lineNumber,
      startOffset: entry.startOffset,
      endOffset: entry.endOffset,
      raw: entry.raw,
      normalized: entry.normalized,
      kind,
      status,
      isFormatValid,
      issues,
      suggestion,
      duplicateOfLine,
      decodedCin,
      decodedLlpin,
    });
  }

  const summary: BatchSummary = {
    totalLines,
    nonBlankCount: entries.length,
    blankLinesSkipped,
    validCount,
    warningCount,
    invalidCount,
    duplicateCount,
    cinCount,
    llpinCount,
  };

  return { items, summary };
}
