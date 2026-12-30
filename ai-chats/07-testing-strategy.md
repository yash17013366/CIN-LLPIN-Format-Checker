## **07 — Testing Strategy**

### **Prompt**

i have implemented the main cin and llpin checker and now i want to test it properly instead of assuming that it works because the interface looks correct, help me create a comprehensive test strategy covering normal inputs, invalid lengths, unknown state codes, incorrect roc codes, unsupported company types, lowercase identifiers, duplicate entries, blank lines, malformed llpins and csv export, include tricky boundary cases that automated evaluators might use, i want the tests to verify both the parsed data and the exact validation status and error messages

### **ChatGPT Answer**

Approach testing as a validation-engine audit proving four things: correct classification (`CIN`, `LLPIN`, `UNKNOWN`), exact component parsing, exact validation status (`VALID`, `VALID_WITH_WARNINGS`, `INVALID`), and accurate, reproducible error/warning messages.

**1. CIN test matrix**
- **Normal & boundary:** Valid unlisted `PTC`, valid listed `PLC`, lowercase/whitespace normalization, leading zeros in registration number preserved as strings, boundary years (`1850`, `currentYear` via injected clock so tests don't break next year, `< 1850` and `> currentYear` rejected).
- **Invalid lengths:** 20-char and 22-char CINs, partial strings, empty input ignored.
- **Invalid characters & positions:** Invalid listing status (`X`), letter in industry code, unknown state code (`ZZ`), letter in year, unsupported company type (`XYZ`), non-numeric registration number, and multiple simultaneous errors reported together.
- **RoC & state edge cases:** Old and new state spellings accepted equally (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`), post-Feb 2026 RoC codes (`DC`, `MR`, `ME`, `UW`, `WR`) with pre-2026 years emitting `"please verify"` warnings, and `L` + private-class types (`PTC`, `OPC`, `FTC`, `GAT`, `ULT`) emitting contradiction warnings.

**2. LLPIN & batch processing tests**
- **LLPIN:** Valid `AAA-1234` and leading zeros (`AAB-0001`), missing hyphen (`AAA1234`), wrong separator (`AAA/1234`, `AAA_1234`), digit in prefix, letter in number, wrong length, and confirming no state or year is inferred.
- **Batch & messy paste:** Duplicate detection referencing the first line number, blank lines preserving source line numbers, comma/semicolon/tab delimiters, quote stripping, internal spaces preserved for fix suggestions, and one malformed entry never interrupting the rest of the batch.

**3. CSV export & Vitest automation**
Verify the complete CSV output includes all rows (even when filtered), escapes commas/quotes/newlines, preserves leading zeros, and neutralises cells starting with `=`, `+`, `-`, or `@`. Use table-driven Vitest tests asserting both parsed components and exact error codes/positions, keeping test fixtures independent of production reference tables.
