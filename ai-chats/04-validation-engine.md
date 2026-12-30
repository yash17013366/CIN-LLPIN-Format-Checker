# Prompt 4 — Map every test case and build the UI

## User prompt

Before the UI, Section 8 has 40 cases but Vitest shows 33 tests. Give me a table mapping each case number to its test name. Add tests for missing or partly covered cases. If one fails, fix the code, not the expected result, unless the specification is wrong; tell me first.

Then build the UI according to `SPEC.md` Sections 6 and 7:
- Use the variables and `.fs-*` classes from `tokens.css` and `components.css`. Do not edit those files.
- Keep parsing and validation out of React; call `src/core`.
- Make the first-time experience clear, with an input, Load sample and plain-English errors.
- Highlight the exact wrong characters inside each invalid identifier.
- "Apply fix" should update only that entry and preserve the rest of the pasted input.
- Summary chips should filter results.
- At 360px, use cards and avoid sideways scrolling.
- Debounce and virtualise 5,000-line results. Use a Web Worker only if needed.
- Run tests, typecheck and production build. Show real output.
- Check empty, sample, all-invalid, very-long-line and 5,000-line states at 360px and 1440px.
- Commit and stop for review. Do not deploy yet.

## Assistant response

Mapped all 40 specification cases to named Vitest tests and expanded the suite from 33 to 44 tests across six files.

Coverage included:
- CIN and LLPIN valid formats and component decoding.
- Leading-zero handling.
- Normalisation and blank-line numbering.
- Exact-position errors and multiple simultaneous errors.
- Missing/wrong LLPIN separators.
- O/0 and whitespace correction suggestions.
- Listing/type contradictions and duplicate detection.
- Empty input and a 5,000-line batch.
- New and legacy state/RoC codes and year boundaries.
- Messy paste and CSV formula-injection protection.

Built the React UI as a presentation layer over `src/core`, including highlighted invalid characters, per-entry Apply fix, summary filters, sample input, copy and CSV export actions, and virtualised results.

The reported verification was:
- Vitest: 44 tests passed across 6 files.
- TypeScript typecheck: passed.
- Vite production build: passed.

The automated browser check could not connect to Chrome because the remote-debugging endpoint was unavailable. This was recorded as a limitation rather than claiming screenshots had been captured.
