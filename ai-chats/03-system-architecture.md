# Prompt 3 — Approve the specification and build the core engine

## User prompt

The specification is approved with these decisions:

- `L` with any of `PTC`, `OPC`, `FTC`, `GAT` or `ULT` is a warning.
- Do not suggest `I`/`l` to `1` corrections for now.
- "Copy valid" copies format-valid entries once each, including entries with warnings.
- CSV export includes every row, including duplicates and invalid entries.
- Pass `currentYear` into the validator so tests remain stable.
- A new RoC code paired with a pre-2026 year remains a "please verify" warning.
- Suggest a correction only if the corrected value passes format validation.

Record these decisions in Section 9. Scaffold Vite + React + TypeScript in this folder. Do not overwrite `tokens.css`, `components.css` or `SPEC.md`. Build `src/core` only, with Vitest tests for Section 8. No UI yet. Run tests and typecheck, show the real output, fix code rather than changing expected results, then commit and stop for review.

## Assistant response

Recorded the approved decisions in `SPEC.md`, scaffolded the Vite/React/TypeScript project and implemented the core modules without building the UI.

Core modules included:
- `types.ts` and `constants.ts`
- `normalizer.ts`
- `cinParser.ts`
- `llpinParser.ts`
- `suggester.ts`
- `csvExport.ts`
- `validator.ts`

The implementation included exact-position errors, year bounds, warnings, safe correction suggestions, CSV formula-injection neutralisation and duplicate-aware copy behaviour.

The initial test run reported 33 passing tests across six files, and TypeScript typechecking completed successfully. The discrepancy between 40 specification cases and 33 test declarations was then raised for explicit mapping and correction rather than ignored.
