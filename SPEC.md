# Bulk CIN / LLPIN Format Checker — Specification (`SPEC.md`)

**Target Product:** Client-side Bulk CIN / LLPIN Format Checker for **filesure.in**  
**Audience:** Chartered Accountants (CAs), Company Secretaries, Corporate Lawyers, and Business Owners  
**Stack:** Vite + React + TypeScript (100% static site, no backend, no AI, no external APIs; pasted data never leaves the browser)  
**Design System:** Strictly uses `tokens.css` and `components.css` variables and `.fs-*` classes. No invented colours or fonts (`Geist` & `Geist Mono` only).

---

## 1. Core Rules & Guarantees

1. **Privacy First:** All parsing, validation, deduplication, and export happen strictly in-memory in the browser. Zero network requests for user data.
2. **Format Only, Never Existence:** Always label valid entries as **"Format valid"** (never "Company exists", "Active", or "Verified with MCA").
3. **No Unencoded Inference:**
   - **LLPIN** (`AAA-1234`) encodes **no state** and **no year**. Do not infer or display state/year for LLPINs.
   - **CIN company types `GOI`, `SGC`, `NPL`** do **not** encode Public vs. Private. Do not infer Public/Private for these three types.
4. **Input Normalization & Messy Paste:**
   - Split input on newlines (`\r?\n`), commas (`,`), semicolons (`;`), and tabs (`\t`).
   - Strip surrounding quotes (`"` or `'`), trim leading/trailing whitespace, and convert to uppercase.
   - Keep internal spaces inside a token so they can be flagged and offered as a fix suggestion.
   - Skip blank entries (while preserving the original 1-based source line number for every non-blank entry).
5. **Exact Position Diagnostics:**
   - For invalid entries, report the exact 1-based character position(s) (or range) that failed and why (e.g., `Position 1: Expected 'L' or 'U', found 'X'`).
6. **Non-Destructive Fix Suggestions:**
   - Detect common typos and formatting issues:
     - `O` ↔ `0` confusion (e.g., letter `O` in numeric positions like industry code, year, registration number, or LLPIN digits; digit `0` in letter positions like state code, company type, or LLPIN prefix).
     - Stray internal spaces (e.g., `U 74999 MH 2020 PTC 123456` or `AAA - 1234`).
     - Missing hyphen in LLPIN (e.g., `AAA1234` → `AAA-1234`).
   - **Never** apply fixes silently. Display the suggested fix alongside an explicit **"Apply fix"** action (and an optional **"Apply all safe fixes"** bulk action).
7. **Warnings & Contradictions:**
   - **Duplicates:** Flag duplicate normalized entries (e.g., `Duplicate of line 3`) as a warning.
   - **Listing vs. Type Contradiction:** Flag `L` (Listed) combined with private/non-public types (such as `PTC`, `OPC`, `FTC`, `GAT`, `ULT`) as a warning, while still noting whether the syntax itself is structurally valid.
   - **Post-Feb 2026 RoC Codes with Earlier Years:** State/RoC codes `DC`, `MR`, `ME`, `UW`, and `WR` were introduced on **16 Feb 2026**; pairing any of them with an incorporation year `< 2026` is flagged as a **warning**.
8. **Scale & Responsiveness (5,000+ Lines):**
   - Must parse, validate, and render 5,000 lines without blocking the UI thread (debounced live checking + chunked/non-blocking processing if needed + windowed/virtualized list rendering).
9. **Safe CSV Export:**
   - CSV export must neutralise cells starting with `=`, `+`, `-`, or `@` (e.g. prefixing with `'`) to prevent CSV formula injection.

---

## 2. Identifier Formats

### 2.1 CIN (Corporate Identification Number — 21 characters)

| Positions (1-based) | Length | Field | Valid Values / Rule |
| :--- | :--- | :--- | :--- |
| `1` | 1 | Listing Status | `L` (Listed) or `U` (Unlisted) |
| `2–6` | 5 | Industry Code (NIC) | 5 ASCII digits (`0–9`) |
| `7–8` | 2 | State / RoC Code | 2 uppercase letters from the verified State Code list |
| `9–12` | 4 | Incorporation Year | 4 ASCII digits (`0–9`), between `1850` and the current year (inclusive); `< 1850` or `> currentYear` is **invalid** |
| `13–15` | 3 | Company Type | 3 uppercase letters from the verified Company Type list |
| `16–21` | 6 | Registration Number | 6 ASCII digits (`0–9`) |

### 2.2 LLPIN (Limited Liability Partnership Identification Number — 8 characters)

| Positions (1-based) | Length | Field | Valid Values / Rule |
| :--- | :--- | :--- | :--- |
| `1–3` | 3 | Prefix | 3 uppercase ASCII letters (`A–Z`) |
| `4` | 1 | Separator | Hyphen (`-`) |
| `5–8` | 4 | Number | 4 ASCII digits (`0–9`) |

---

## 3. Verification of States & Company Types Lists

### 3.1 States / RoC Codes List Verification
Accepted list (45 codes — original 37 + 8 added):
`AN AP AR AS BR CH CG CT DC DD DL DN GA GJ HP HR JH JK KA KL LA LD ME MH ML MN MP MZ MR NL OD OR PB PN PY RJ SK TG TS TN TR TZ UP UK UR UA UT UW WB WR`

**Additions & notes:**
1. **Added State / RoC codes:**
   - `PN` (Pune, Maharashtra)
   - `TZ` (Coimbatore, Tamil Nadu)
   - `UT` (Uttarakhand)
   - `DC` (Delhi) — *new from 16 Feb 2026*
   - `MR` (Maharashtra) — *new from 16 Feb 2026*
   - `ME` (Maharashtra) — *new from 16 Feb 2026*
   - `UW` (Uttar Pradesh) — *new from 16 Feb 2026*
   - `WR` (West Bengal) — *new from 16 Feb 2026*
   - Pairing `DC`, `MR`, `ME`, `UW`, or `WR` with an incorporation year earlier than `2026` produces a **warning** (not an error).
2. **Accepted old & new spellings:**
   - Both `OR` and `OD` (Odisha/Orissa), `TG` and `TS` (Telangana), `UR` and `UT` (Uttarakhand), as well as `CG`/`CT`, `UK`/`UA`, `DN`/`DD`, and `LA` are accepted equally as valid state/RoC codes without labelling either spelling "official".

### 3.2 Company Types List Verification
Accepted list (12 codes):
`PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT`

**Flagged items & findings:**
- All 12 are genuine MCA CIN company type codes:
  - **Private-class (cannot be `L` Listed):** `PTC` (Private Limited), `OPC` (One Person Company), `FTC` (Foreign Subsidiary – Private), `GAT` (General Association – Private), `ULT` (Private Unlimited Liability).
  - **Public-class:** `PLC` (Public Limited), `FLC` (Financial Lease Company (Public)), `GAP` (General Association – Public), `ULL` (Public Unlimited Liability).
  - **Ownership/Purpose-only (do NOT encode Public vs. Private):** `NPL` (Section 8 / Non-Profit), `GOI` (Government of India Undertaking), `SGC` (State Government Company).

---

## 4. Architecture & Folder Structure

Pure parsing/validation logic lives in `src/core` with zero React/DOM dependencies. React components in `src/components` and `src/App.tsx` only manage UI state and render results.

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tokens.css                  # Existing FileSure design tokens (untouched)
├── components.css              # Existing FileSure UI primitives (untouched)
└── src/
    ├── main.tsx                # Imports tokens.css, components.css, app.css
    ├── app.css                 # Layout & app-specific styles using tokens only
    ├── App.tsx                 # Top-level state, header, workspace, footer
    ├── core/
    │   ├── constants.ts        # State codes map, company type map, labels
    │   ├── normalizer.ts       # Line splitting, trimming, uppercasing, blank-skipping
    │   ├── suggester.ts        # O/0, stray spaces, missing hyphen fix suggestions
    │   ├── cinParser.ts        # 21-char CIN position validator & field decoder
    │   ├── llpinParser.ts      # AAA-1234 LLPIN validator
    │   ├── csvExport.ts        # Safe CSV serialization (formula-injection neutralisation)
    │   ├── validator.ts        # Orchestrates batch check, duplicates, warnings, summary
    │   └── __tests__/
    │       ├── cinParser.test.ts
    │       ├── llpinParser.test.ts
    │       ├── normalizer.test.ts
    │       ├── suggester.test.ts
    │       ├── csvExport.test.ts
    │       └── validator.test.ts
    └── components/
        ├── Header.tsx          # .fs-header with FileSure branding & privacy badge
        ├── InputPanel.tsx      # Textarea, sample loader, file/paste info, clear, check
        ├── SummaryBar.tsx      # Total, Format Valid, Warnings, Invalid counts + filter chips
        ├── ResultsList.tsx     # Virtualized/windowed table (desktop) & cards (phone)
        ├── ResultRow.tsx       # Single entry row/card with decoded fields & fix button
        └── EmptyState.tsx      # First-time user guide + format cheatsheet
```

---

## 5. Result Data Type (`src/core/types.ts`)

```ts
export type IdentifierKind = 'CIN' | 'LLPIN' | 'UNKNOWN';

export type ValidationStatus = 'valid' | 'warning' | 'invalid';

export type IssueSeverity = 'error' | 'warning';

export interface PositionIssue {
  /** 1-based start character index in the normalized (or trimmed) token */
  startPos: number;
  /** 1-based end character index (inclusive) */
  endPos: number;
  /** Human-readable field name, e.g. "State Code", "Listing Status" */
  field: string;
  /** Exact reason for failure or warning */
  message: string;
  severity: IssueSeverity;
  code:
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
}

export interface FixSuggestion {
  /** Suggested corrected value */
  suggested: string;
  /** Short description of what changed, e.g. "Replaced 'O' with '0' at pos 5; removed spaces" */
  reason: string;
  /** Kinds of transformations applied */
  fixesApplied: Array<'O_TO_ZERO' | 'ZERO_TO_O' | 'STRAY_SPACES' | 'MISSING_HYPHEN'>;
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
  // Explicitly no state and no year
}

export interface CheckResultItem {
  /** Unique stable ID for React key / virtualization */
  id: string;
  /** 1-based line number from the user's raw input */
  lineNumber: number;
  /** Raw trimmed line as entered (uppercased for display, or original preserved) */
  raw: string;
  /** Normalized token (trimmed, uppercased) */
  normalized: string;
  kind: IdentifierKind;
  status: ValidationStatus;
  /** True only when structural syntax is valid (may still have warnings like duplicate or contradiction) */
  isFormatValid: boolean;
  /** Exact position errors and/or warnings */
  issues: PositionIssue[];
  /** Non-null if a repairable typo/format issue was detected */
  suggestion: FixSuggestion | null;
  /** Line number of first occurrence if this entry is a duplicate */
  duplicateOfLine: number | null;
  /** Populated when CIN format is valid */
  decodedCin: DecodedCin | null;
  /** Populated when LLPIN format is valid */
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
```

---

## 6. Screen States

1. **Empty State (First-Time User):**
   - Clear headline & 1-line privacy reassurance ("Checked locally in your browser — pasted data never leaves this device").
   - Prominent textarea with placeholder showing 1 sample CIN and 1 sample LLPIN.
   - Quick-action **"Load sample batch"** button (populates a realistic mix of valid CINs, valid LLPINs, a duplicate, a contradiction, and common typos so a first-time user can see how it works in 1 click).
   - Concise format reference card (CIN 21-char breakdown + LLPIN `AAA-1234` breakdown).
2. **Active / Results State:**
   - **Summary Bar:** 4 clickable filter chips (`All`, `Format valid`, `Warnings`, `Invalid`) using `.fs-chip` semantic variants (`--success`, `--warning`, `--error`).
   - **Bulk Actions:** Copy valid list, Export CSV (client-side Blob download), "Apply all safe fixes" (if suggestions exist), Clear.
   - **Results View:**
     - **Valid:** Green `.fs-chip--success` ("Format valid") + decoded breakdown (Listing, State name, Year, Type — or for LLPIN, just `LLPIN · Format valid` with no state/year).
     - **Warning:** Amber `.fs-chip--warning` ("Format valid · Warning" or "Duplicate") with exact explanation (e.g., `Line 4: L (Listed) contradicts PTC (Private Limited Company)` or `Duplicate of line 1`).
     - **Invalid:** Red `.fs-chip--error` ("Invalid") with character-position pointer/highlights and exact reason + optional **"Apply fix: `<suggested>`"** `.fs-btn--soft` button.
3. **Filtered Empty State:**
   - When a user clicks e.g. `Invalid` filter and there are 0 invalid rows, show a clean message ("No invalid entries in this batch") with a "Show all" button.
4. **Large Input State (5,000+ lines):**
   - Virtualized/windowed rendering (only ~25–40 visible rows in DOM at any time) so scrolling and filtering remain 60fps.
   - Shows exact line count and parse time/status without UI lag.

---

## 7. Laptop & Phone Layouts

### 7.1 Laptop / Desktop (`>= 768px`)
- **Sticky `.fs-header`**: FileSure wordmark/logo + "Bulk CIN / LLPIN Checker" title + `.fs-chip--brand` ("100% Client-Side").
- **Two-column or Stacked Workspace** (`max-width: 1200px`, centered):
  - Top/Left: Input `.fs-card` with monospace textarea (`--ts-code-body`), line counter, "Load sample", and "Clear". Validation runs automatically (debounced) as the user types or pastes — no separate "Check" button.
  - Bottom/Right: Summary `.fs-band` with filter chips + search box (`.fs-field`) + Export CSV button (with formula-injection neutralisation), followed by a clean virtualized results table with columns: `Line`, `Input`, `Type`, `Status`, `Details / Diagnostics`, `Action`.
- **`.fs-footer`**: Dark ink footer (`--ink-bg`) with privacy note and format disclaimer.

### 7.2 Phone (`< 768px`)
- **Single-column stacked flow** with `16px` (`--space-4`) horizontal padding and `44px+` touch targets.
- **Input `.fs-card`:** Compact textarea (6–8 rows, `--ts-code-body`) with debounced auto-check on type/paste (no separate "Check" button), and "Load sample" & "Clear" buttons side-by-side.
- **Sticky / Collapsible Summary Bar:** Horizontally scrollable `.fs-chip` filter pills (`All`, `Valid`, `Warnings`, `Invalid`) with counts so the user can jump straight to errors without scrolling past 100 valid rows.
- **Card-based Results (replaces wide table):** Each entry renders as a compact `.fs-card` showing:
  - Top row: `#Line` + Monospace token (`--ts-code-medium`, `word-break: break-all`) + Status `.fs-chip`.
  - Middle: Decoded pills (for valid CIN/LLPIN) OR exact position error list (for invalid).
  - Bottom (if applicable): Full-width `.fs-btn--soft` **"Apply fix → `<suggested>`"** button.

---

## 8. Test Cases (34 Cases)

### Valid CINs
1. **Standard Unlisted PTC:** `U74999MH2020PTC123456` → Format valid, CIN, Unlisted, Maharashtra, 2020, Private Limited Company.
2. **Standard Listed PLC:** `L17110MH1973PLC019786` → Format valid, CIN, Listed, Maharashtra, 1973, Public Limited Company.
3. **One Person Company (Unlisted):** `U72900KA2019OPC123456` → Format valid, CIN, Unlisted, Karnataka, 2019, One Person Company (Private).
4. **Section 8 / NPL (no Public/Private inference):** `U85300DL2018NPL123456` → Format valid, `ownershipClass: null` (does not infer Public or Private).
5. **GOI / SGC (no Public/Private inference):** `L23201MH1959GOI011388` and `U40100GJ2005SGC045678` → Format valid, `ownershipClass: null`.
6. **Foreign Subsidiary (`FTC`) & Financial Lease Company (`FLC`):** `U72200HR2015FTC054321` (Foreign Subsidiary – Private) and `L65990MH2010FLC200123` (Financial Lease Company (Public)) → Format valid.
7. **Guaranty & Unlimited (`GAP`, `GAT`, `ULL`, `ULT`):** `U91990TN2012GAP085123`, `U91990TN2012GAT085124`, `U67120WB2008ULL123456`, `U67120WB2008ULT123457` → Format valid.
8. **Legacy/Regional State Codes (`OR`, `TG`, `DD`, `DN`, `LA`):** `U74999OR2005PTC008123`, `U72200TG2015PTC099123`, `U24100DD2000PTC001234`, `U74999LA2021PTC000123` → Format valid.

### Valid LLPINs
9. **Standard LLPIN:** `AAA-1234` → Format valid, LLPIN, no state or year decoded.
10. **LLPIN with leading zeros:** `AAB-0001` → Format valid, LLPIN.
11. **Lowercase & whitespace normalization:** `  u74999mh2020ptc123456  ` and `  aaa-1234  ` → Trimmed, uppercased, Format valid.
12. **Blank lines skipped with accurate line numbers:** Input with blank lines on lines 1 and 3, valid CIN on line 4 → `lineNumber: 4`, `blankLinesSkipped: 2`.

### Invalid CIN Positions & Reasons
13. **Wrong length (too short / too long):** `U74999MH2020PTC12345` (20 chars) and `U74999MH2020PTC1234567` (22 chars) → Invalid, `INVALID_LENGTH`.
14. **Invalid Listing Status (pos 1):** `X74999MH2020PTC123456` → Invalid at position `1` (expected `L` or `U`, found `X`).
15. **Invalid Industry Code (pos 2–6):** `U74A99MH2020PTC123456` → Invalid at position `4` (expected digit `0–9`, found `A`).
16. **Invalid State Code (pos 7–8):** `U74999XX2020PTC123456` → Invalid at positions `7–8` (`XX` is not a recognized state code).
17. **Invalid Year (pos 9–12):** `U74999MH20A0PTC123456` → Invalid at position `11` (expected digit `0–9`, found `A`).
18. **Invalid Company Type (pos 13–15):** `U74999MH2020XYZ123456` → Invalid at positions `13–15` (`XYZ` is not a recognized company type).
19. **Invalid Registration Number (pos 16–21):** `U74999MH2020PTC12345Z` → Invalid at position `21` (expected digit `0–9`, found `Z`).
20. **Multiple simultaneous errors in one CIN:** `X74A99XX2020XYZ12345Z` → Reports all 5 failing positions clearly.

### Invalid LLPIN Positions & Reasons
21. **LLPIN missing hyphen:** `AAA1234` → Invalid at position `4`, suggests `AAA-1234` (`MISSING_LLPIN_HYPHEN`).
22. **LLPIN wrong separator:** `AAA/1234` or `AAA_1234` → Invalid at position `4` (expected `-`).
23. **LLPIN digit in prefix (pos 1–3):** `A1A-1234` → Invalid at position `2` (expected `A–Z`, found `1`).
24. **LLPIN letter in number (pos 5–8):** `AAA-12A4` → Invalid at position `7` (expected `0–9`, found `A`).
25. **LLPIN wrong length:** `AA-1234` or `AAA-12345` → Invalid, `INVALID_LENGTH`.

### Fix Suggestions (Never Applied Silently)
26. **CIN `O` instead of `0` in numeric fields:** `U74999MH2O2OPTC123456` → Invalid at pos `10, 12`; suggests `U74999MH2020PTC123456`.
27. **CIN `0` instead of `O` in letter fields:** `U74999MH20200PC123456` → Invalid at pos `13–15` (`0PC`); suggests `U74999MH2020OPC123456`.
28. **LLPIN `O` instead of `0` in number:** `AAA-12O4` → Invalid at pos `7`; suggests `AAA-1204`.
29. **Stray internal spaces in CIN & LLPIN:** `U74999 MH 2020 PTC 123456` and `AAA - 1234` → Invalid; suggests `U74999MH2020PTC123456` and `AAA-1234` (`STRAY_SPACES`).

### Warnings, Contradictions & Duplicates
30. **Listing contradiction (`L` + `PTC`):** `L74999MH2020PTC123456` → `isFormatValid: true`, `status: 'warning'`, `LISTING_TYPE_CONTRADICTION`.
31. **Listing contradiction (`L` + `OPC` / `FTC` / `GAT` / `ULT`):** `L72900KA2019OPC123456` → `status: 'warning'`, `LISTING_TYPE_CONTRADICTION`.
32. **Duplicate detection (with case/whitespace differences):** Line 1 `U74999MH2020PTC123456` and Line 5 `  u74999mh2020ptc123456 ` → Line 5 flagged with `DUPLICATE_ENTRY`, `duplicateOfLine: 1`, `status: 'warning'`.

### Edge Cases & Performance
33. **Empty / whitespace-only input:** `""` or `"\n  \n\t\n"` → `items: []`, `nonBlankCount: 0`, renders Empty State without errors.
34. **5,000-line batch handling:** 5,000 mixed CIN/LLPIN lines parsed by `validateBatch` with accurate summary counts and duplicate tracking, and rendered via virtualized list without blocking the UI.

### New State/RoC Codes, Year Bounds, Messy Paste & CSV Safety
35. **New RoC codes with `>= 2026` year:** `U74999DC2026PTC123456`, `U74999MR2026PTC123456`, `U74999ME2026PTC123456`, `U74999UW2026PTC123456`, `U74999WR2026PTC123456`, plus `PN` & `TZ` (e.g. `U74999PN2020PTC123456`, `U74999TZ2020PTC123456`) → Format valid, no warning.
36. **Post-Feb 2026 RoC codes with earlier year (`< 2026`):** `U74999DC2025PTC123456`, `U74999WR2020PTC123456` → `isFormatValid: true`, `status: 'warning'`, `STATE_YEAR_MISMATCH`.
37. **Old & new state spellings accepted equally:** `U74999OR2005PTC008123` & `U74999OD2005PTC008123`, `U72200TG2015PTC099123` & `U72200TS2015PTC099123`, `U74999UR2010PTC001234` & `U74999UT2010PTC001234` → Format valid, no warning.
38. **Year bounds (`< 1850` or `> currentYear`):** `U74999MH1849PTC123456` and `U74999MH2099PTC123456` → Invalid at positions `9–12` (`INVALID_YEAR`). Boundary years `1850` and current year (`2026`) → Format valid.
39. **Messy paste delimiters & surrounding quotes:** `"U74999MH2020PTC123456", 'AAA-1234';U72900KA2019OPC123456\tU74999 MH 2020 PTC 123456` → Splits into 4 entries, strips surrounding quotes, preserves internal spaces on the 4th entry and suggests `U74999MH2020PTC123456`.
40. **CSV formula injection neutralisation:** Exporting a row whose raw input starts with `=`, `+`, `-`, or `@` (e.g. `=CMD|'/C calc'!A0` or `+1234`) prefixes the cell with `'` before CSV quoting so spreadsheet apps do not execute formulas.

---

## 9. Approved Decisions (Resolved)

1. **Year bounds (`1850` to `currentYear`):** Years `< 1850` or `> currentYear` are **invalid** (`INVALID_YEAR`). `currentYear` is passed into the validator (defaulting to `new Date().getFullYear()`) so tests remain deterministic across years.
2. **`L` + Private-class contradictions:** `L` paired with **any** of `PTC`, `OPC`, `FTC`, `GAT`, or `ULT` triggers `LISTING_TYPE_CONTRADICTION` (warning).
3. **Typo suggestions:** Only suggest `O`↔`0`, stray internal spaces, and missing LLPIN hyphen (no `I`/`l` → `1` suggestions). **Only suggest a fix if the fixed value actually passes format validation.**
4. **New RoC codes (`DC`, `MR`, `ME`, `UW`, `WR`) with pre-2026 year:** Remains a **warning** worded with `"please verify"` (e.g., `"RoC code 'DC' was introduced on 16 Feb 2026, before incorporation year 2025 — please verify"`), since we cannot determine the reason from the number alone.
5. **"Copy valid" vs. CSV export:**
   - **"Copy valid"** copies format-valid entries **once each** (deduplicated), including entries with warnings.
   - **CSV export** includes **every row**, including duplicates and invalid entries (with `=`, `+`, `-`, `@` cells neutralised).
