import { DecodedLlpin, PositionIssue } from './types';

export interface LlpinParseResult {
  isFormatValid: boolean;
  issues: PositionIssue[];
  decoded: DecodedLlpin | null;
}

function isAsciiUpperLetter(ch: string): boolean {
  return ch >= 'A' && ch <= 'Z';
}

function isAsciiDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

/**
 * Validates an LLPIN in AAA-1234 format (8 characters).
 * Note: LLPIN encodes neither state nor incorporation year.
 */
export function parseLlpin(token: string): LlpinParseResult {
  const issues: PositionIssue[] = [];

  if (token.length === 7 && /^[A-Z0-9]{7}$/.test(token)) {
    issues.push({
      startPos: 4,
      endPos: 4,
      field: 'Separator',
      message: 'Position 4: Missing hyphen "-" between 3-letter prefix and 4 digits',
      severity: 'error',
      code: 'MISSING_LLPIN_HYPHEN',
    });
    return { isFormatValid: false, issues, decoded: null };
  }

  if (token.length !== 8) {
    issues.push({
      startPos: 1,
      endPos: Math.max(1, token.length),
      field: 'Length',
      message: `Expected 8 characters (AAA-1234), found ${token.length}`,
      severity: 'error',
      code: 'INVALID_LENGTH',
    });
    return { isFormatValid: false, issues, decoded: null };
  }

  for (let i = 0; i < 3; i++) {
    const ch = token[i] ?? '';
    if (!isAsciiUpperLetter(ch)) {
      issues.push({
        startPos: i + 1,
        endPos: i + 1,
        field: 'LLPIN Prefix',
        message: `Position ${i + 1}: Expected letter A-Z, found "${ch}"`,
        severity: 'error',
        code: 'INVALID_LLPIN_PREFIX',
      });
    }
  }

  const sep = token[3] ?? '';
  if (sep !== '-') {
    issues.push({
      startPos: 4,
      endPos: 4,
      field: 'Separator',
      message: `Position 4: Expected "-", found "${sep}"`,
      severity: 'error',
      code: 'MISSING_LLPIN_HYPHEN',
    });
  }

  for (let i = 4; i < 8; i++) {
    const ch = token[i] ?? '';
    if (!isAsciiDigit(ch)) {
      issues.push({
        startPos: i + 1,
        endPos: i + 1,
        field: 'LLPIN Number',
        message: `Position ${i + 1}: Expected digit 0-9, found "${ch}"`,
        severity: 'error',
        code: 'INVALID_LLPIN_NUMBER',
      });
    }
  }

  if (issues.length > 0) {
    return { isFormatValid: false, issues, decoded: null };
  }

  return {
    isFormatValid: true,
    issues: [],
    decoded: {
      prefix: token.slice(0, 3),
      number: token.slice(4, 8),
    },
  };
}
