# Prompt 2 — Correct and expand the specification

## User prompt

Update `SPEC.md` before writing code:

1. Add state/RoC codes `PN`, `TZ`, `UT`, `DC`, `MR`, `ME`, `UW` and `WR`. `DC`, `MR`, `ME`, `UW` and `WR` are new from 16 February 2026, so pairing one with an earlier year should be a warning.
2. Accept old and new spellings such as `OR`/`OD`, `TG`/`TS` and `UR`/`UT` without calling either spelling "official".
3. Correct `FLC` to "Financial Lease Company (Public)", not a foreign subsidiary.
4. Add the missing Ambiguities section. A year below 1850 or after the current year is invalid.
5. Handle messy paste: split on newlines, commas, semicolons and tabs; preserve internal spaces for fix suggestions; ignore surrounding quotes.
6. Neutralise CSV cells beginning with `=`, `+`, `-` or `@`.
7. Validate automatically with debounce; no separate Check button.
8. Remove the strict sub-100ms unit-test requirement. Check that 5,000 lines do not block the UI.
9. Add tests for all these changes.

Show the changed sections and wait for approval.

## Assistant response

Updated the specification to include the requested reference codes, year rules, paste handling, CSV safety and performance expectations.

Key changes:
- Added the requested state/RoC codes and accepted the specified legacy/new spellings equally.
- Added a `STATE_YEAR_MISMATCH` warning for the listed post-February-2026 codes paired with an earlier year. The message asks the user to verify rather than asserting that the identifier is impossible.
- Corrected the FLC description.
- Defined the valid year range as 1850 through the supplied current year, inclusive.
- Added comma, semicolon and tab delimiters, quote stripping and preservation of internal spaces.
- Required formula-injection neutralisation for CSV exports.
- Specified debounced live validation.
- Replaced the strict timing assertion with a large-batch accuracy and responsiveness requirement.
- Expanded the test plan to 40 numbered cases.

The revised specification was presented for approval before implementation.
