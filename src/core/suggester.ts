import { parseCin } from './cinParser';
import { parseLlpin } from './llpinParser';
import { FixKind, FixSuggestion } from './types';

function replaceCharsAt(
  chars: string[],
  indices: number[],
  from: string,
  to: string,
): boolean {
  let changed = false;
  for (const idx of indices) {
    if (chars[idx] === from) {
      chars[idx] = to;
      changed = true;
    }
  }
  return changed;
}

const CIN_NUMERIC_INDICES = [1, 2, 3, 4, 5, 8, 9, 10, 11, 15, 16, 17, 18, 19, 20];
const CIN_LETTER_INDICES = [6, 7, 12, 13, 14];
const LLPIN_LETTER_INDICES = [0, 1, 2];
const LLPIN_NUMERIC_INDICES = [4, 5, 6, 7];

function buildReason(fixes: FixKind[]): string {
  const parts: string[] = [];
  if (fixes.includes('STRAY_SPACES')) parts.push('removed stray spaces');
  if (fixes.includes('MISSING_HYPHEN')) parts.push('inserted hyphen');
  if (fixes.includes('O_TO_ZERO')) parts.push('replaced O with 0');
  if (fixes.includes('ZERO_TO_O')) parts.push('replaced 0 with O');
  if (parts.length === 0) return '';
  const joined = parts.join('; ');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

/**
 * Generates a non-destructive fix suggestion for an invalid token.
 * Handles: stray spaces, missing LLPIN hyphen, and O<->0 confusion.
 * Only returns a suggestion if the repaired value passes format validation.
 */
export function suggestFix(token: string, currentYear: number): FixSuggestion | null {
  const fixesApplied: FixKind[] = [];
  let candidate = token;

  if (/\s/.test(candidate)) {
    candidate = candidate.replace(/\s+/g, '');
    fixesApplied.push('STRAY_SPACES');
  }

  // Try LLPIN repair (7 chars missing hyphen or 8 chars with hyphen)
  if (candidate.length === 7 && /^[A-Z0]{3}[0-9O]{4}$/.test(candidate)) {
    candidate = `${candidate.slice(0, 3)}-${candidate.slice(3)}`;
    fixesApplied.push('MISSING_HYPHEN');
  }

  if (candidate.length === 8) {
    const chars = candidate.split('');
    if (replaceCharsAt(chars, LLPIN_LETTER_INDICES, '0', 'O')) {
      fixesApplied.push('ZERO_TO_O');
    }
    if (replaceCharsAt(chars, LLPIN_NUMERIC_INDICES, 'O', '0')) {
      fixesApplied.push('O_TO_ZERO');
    }
    const fixedLlpin = chars.join('');
    if (fixedLlpin !== token && fixesApplied.length > 0 && parseLlpin(fixedLlpin).isFormatValid) {
      return {
        suggested: fixedLlpin,
        reason: buildReason(fixesApplied),
        fixesApplied,
      };
    }
    return null;
  }

  // Try CIN repair (21 chars)
  if (candidate.length === 21) {
    const chars = candidate.split('');
    if (replaceCharsAt(chars, CIN_NUMERIC_INDICES, 'O', '0')) {
      fixesApplied.push('O_TO_ZERO');
    }
    if (replaceCharsAt(chars, CIN_LETTER_INDICES, '0', 'O')) {
      fixesApplied.push('ZERO_TO_O');
    }
    const fixedCin = chars.join('');
    if (fixedCin !== token && fixesApplied.length > 0 && parseCin(fixedCin, currentYear).isFormatValid) {
      return {
        suggested: fixedCin,
        reason: buildReason(fixesApplied),
        fixesApplied,
      };
    }
  }

  return null;
}
