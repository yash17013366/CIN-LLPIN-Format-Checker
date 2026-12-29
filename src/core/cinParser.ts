import {
  COMPANY_TYPES,
  MIN_INCORPORATION_YEAR,
  NEW_ROC_EFFECTIVE_YEAR,
  POST_FEB_2026_ROC_CODES,
  STATE_CODES,
} from './constants';
import { DecodedCin, PositionIssue } from './types';

export interface CinParseResult {
  isFormatValid: boolean;
  issues: PositionIssue[];
  decoded: DecodedCin | null;
}

function isAsciiDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

/**
 * Validates a 21-character CIN and decodes its fields.
 * Reports exact 1-based positions for every invalid segment.
 */
export function parseCin(token: string, currentYear: number): CinParseResult {
  const issues: PositionIssue[] = [];

  if (token.length !== 21) {
    issues.push({
      startPos: 1,
      endPos: Math.max(1, token.length),
      field: 'Length',
      message: `Expected 21 characters for CIN, found ${token.length}`,
      severity: 'error',
      code: 'INVALID_LENGTH',
    });
    return { isFormatValid: false, issues, decoded: null };
  }

  // Position 1: Listing status (L or U)
  const listingChar = token[0] ?? '';
  if (listingChar !== 'L' && listingChar !== 'U') {
    issues.push({
      startPos: 1,
      endPos: 1,
      field: 'Listing Status',
      message: `Position 1: Expected "L" or "U", found "${listingChar}"`,
      severity: 'error',
      code: 'INVALID_LISTING',
    });
  }

  // Positions 2-6: 5-digit Industry Code (NIC)
  for (let i = 1; i < 6; i++) {
    const ch = token[i] ?? '';
    if (!isAsciiDigit(ch)) {
      issues.push({
        startPos: i + 1,
        endPos: i + 1,
        field: 'Industry Code',
        message: `Position ${i + 1}: Expected digit 0-9, found "${ch}"`,
        severity: 'error',
        code: 'INVALID_INDUSTRY_CODE',
      });
    }
  }

  // Positions 7-8: 2-letter State / RoC Code
  const stateCode = token.slice(6, 8);
  const stateName = STATE_CODES[stateCode];
  if (!stateName) {
    issues.push({
      startPos: 7,
      endPos: 8,
      field: 'State / RoC Code',
      message: `Positions 7-8: "${stateCode}" is not a recognized state or RoC code`,
      severity: 'error',
      code: 'INVALID_STATE_CODE',
    });
  }

  // Positions 9-12: 4-digit Incorporation Year (1850..currentYear)
  const yearSlice = token.slice(8, 12);
  let yearDigitsValid = true;
  for (let i = 8; i < 12; i++) {
    const ch = token[i] ?? '';
    if (!isAsciiDigit(ch)) {
      yearDigitsValid = false;
      issues.push({
        startPos: i + 1,
        endPos: i + 1,
        field: 'Incorporation Year',
        message: `Position ${i + 1}: Expected digit 0-9, found "${ch}"`,
        severity: 'error',
        code: 'INVALID_YEAR',
      });
    }
  }
  const yearNum = yearDigitsValid ? Number(yearSlice) : NaN;
  if (yearDigitsValid && (yearNum < MIN_INCORPORATION_YEAR || yearNum > currentYear)) {
    issues.push({
      startPos: 9,
      endPos: 12,
      field: 'Incorporation Year',
      message:
        yearNum < MIN_INCORPORATION_YEAR
          ? `Positions 9-12: Year ${yearSlice} is before ${MIN_INCORPORATION_YEAR}`
          : `Positions 9-12: Year ${yearSlice} is after ${currentYear}`,
      severity: 'error',
      code: 'INVALID_YEAR',
    });
  }

  // Positions 13-15: 3-letter Company Type
  const companyTypeCode = token.slice(12, 15);
  const companyTypeInfo = COMPANY_TYPES[companyTypeCode];
  if (!companyTypeInfo) {
    issues.push({
      startPos: 13,
      endPos: 15,
      field: 'Company Type',
      message: `Positions 13-15: "${companyTypeCode}" is not a recognized company type`,
      severity: 'error',
      code: 'INVALID_COMPANY_TYPE',
    });
  }

  // Positions 16-21: 6-digit Registration Number
  for (let i = 15; i < 21; i++) {
    const ch = token[i] ?? '';
    if (!isAsciiDigit(ch)) {
      issues.push({
        startPos: i + 1,
        endPos: i + 1,
        field: 'Registration Number',
        message: `Position ${i + 1}: Expected digit 0-9, found "${ch}"`,
        severity: 'error',
        code: 'INVALID_REG_NUMBER',
      });
    }
  }

  if (issues.length > 0 || !stateName || !companyTypeInfo) {
    return { isFormatValid: false, issues, decoded: null };
  }

  const warnings: PositionIssue[] = [];

  // Warning: L (Listed) with Private-class company type
  if (listingChar === 'L' && companyTypeInfo.ownershipClass === 'Private') {
    warnings.push({
      startPos: 1,
      endPos: 1,
      field: 'Listing vs. Company Type',
      message: `Listed ("L") contradicts "${companyTypeCode}" (${companyTypeInfo.label})`,
      severity: 'warning',
      code: 'LISTING_TYPE_CONTRADICTION',
    });
  }

  // Warning: Post-Feb 2026 RoC code paired with an earlier incorporation year
  if (POST_FEB_2026_ROC_CODES.has(stateCode) && yearNum < NEW_ROC_EFFECTIVE_YEAR) {
    warnings.push({
      startPos: 7,
      endPos: 8,
      field: 'RoC Code vs. Year',
      message: `RoC code "${stateCode}" was introduced on 16 Feb ${NEW_ROC_EFFECTIVE_YEAR}, before year ${yearSlice}; please verify.`,
      severity: 'warning',
      code: 'STATE_YEAR_MISMATCH',
    });
  }

  const listingCode = listingChar as 'L' | 'U';

  return {
    isFormatValid: true,
    issues: warnings,
    decoded: {
      listing: {
        code: listingCode,
        label: listingCode === 'L' ? 'Listed' : 'Unlisted',
      },
      industryCode: token.slice(1, 6),
      state: {
        code: stateCode,
        name: stateName,
      },
      year: yearSlice,
      companyType: {
        code: companyTypeCode,
        label: companyTypeInfo.label,
        ownershipClass: companyTypeInfo.ownershipClass,
      },
      registrationNumber: token.slice(15, 21),
    },
  };
}
