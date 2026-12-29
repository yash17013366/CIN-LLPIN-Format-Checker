export type IdentifierKind = 'CIN' | 'LLPIN' | 'UNKNOWN';

export type ValidationStatus = 'valid' | 'warning' | 'invalid';

export type IssueSeverity = 'error' | 'warning';

export type IssueCode =
  | 'INVALID_LENGTH'
  | 'INVALID_LISTING'
  | 'INVALID_INDUSTRY_CODE'
  | 'INVALID_STATE_CODE'
  | 'INVALID_YEAR'
  | 'INVALID_COMPANY_TYPE'
  | 'INVALID_REG_NUMBER'
  | 'INVALID_LLPIN_PREFIX'
  | 'MISSING_LLPIN_HYPHEN'
  | 'INVALID_LLPIN_NUMBER'
  | 'LISTING_TYPE_CONTRADICTION'
  | 'STATE_YEAR_MISMATCH'
  | 'DUPLICATE_ENTRY';

export interface PositionIssue {
  /** 1-based start character index in the normalized token */
  startPos: number;
  /** 1-based end character index (inclusive) */
  endPos: number;
  /** Human-readable field name */
  field: string;
  /** Exact reason for failure or warning */
  message: string;
  severity: IssueSeverity;
  code: IssueCode;
}

export type FixKind = 'O_TO_ZERO' | 'ZERO_TO_O' | 'STRAY_SPACES' | 'MISSING_HYPHEN';

export interface FixSuggestion {
  /** Suggested corrected value (guaranteed to pass format validation) */
  suggested: string;
  /** Short description of what changed */
  reason: string;
  /** Kinds of transformations applied */
  fixesApplied: FixKind[];
}

export interface DecodedCin {
  listing: { code: 'L' | 'U'; label: 'Listed' | 'Unlisted' };
  industryCode: string;
  state: { code: string; name: string };
  year: string;
  companyType: {
    code: string;
    label: string;
    /** Null for GOI, SGC, NPL because they do not encode public/private */
    ownershipClass: 'Private' | 'Public' | null;
  };
  registrationNumber: string;
}

export interface DecodedLlpin {
  prefix: string;
  number: string;
}

export interface CheckResultItem {
  id: string;
  lineNumber: number;
  /** 0-based start character offset of the raw token in the original input string */
  startOffset: number;
  /** 0-based end character offset (exclusive) of the raw token in the original input string */
  endOffset: number;
  raw: string;
  normalized: string;
  kind: IdentifierKind;
  status: ValidationStatus;
  isFormatValid: boolean;
  issues: PositionIssue[];
  suggestion: FixSuggestion | null;
  duplicateOfLine: number | null;
  decodedCin: DecodedCin | null;
  decodedLlpin: DecodedLlpin | null;
}

export interface BatchSummary {
  totalLines: number;
  nonBlankCount: number;
  blankLinesSkipped: number;
  validCount: number;
  warningCount: number;
  invalidCount: number;
  duplicateCount: number;
  cinCount: number;
  llpinCount: number;
}

export interface BatchCheckResult {
  items: CheckResultItem[];
  summary: BatchSummary;
}

export interface ValidateOptions {
  /** Current year for CIN incorporation year upper-bound validation. Defaults to new Date().getFullYear(). */
  currentYear?: number;
}
