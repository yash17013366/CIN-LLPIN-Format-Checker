# Prompt 1 — Understand the assignment and define the product

## User prompt

We're building a bulk CIN / LLPIN checker for CAs, lawyers and business owners, as if it were going live on filesure.in tomorrow. The application should be clear for first-time users, work on phones and laptops, and handle empty, invalid and very long input.

Use Vite, React and TypeScript. It must be a static client-side application with no backend, AI service or external API. Pasted data must never leave the browser.

Use the existing `tokens.css` and `components.css` design system. Do not invent new colours or fonts.

Support:
- CIN: 21 characters, comprising listing indicator, five-digit industry code, two-letter state/RoC code, four-digit year, three-letter company type and six-digit registration number.
- LLPIN: `AAA-1234`.
- One identifier per line, trimming outer whitespace, converting to uppercase and skipping blank lines.
- Exact position-level error messages.
- No unsupported inference: LLPIN has no state/year; `GOI`, `SGC` and `NPL` do not encode public/private status.
- Say "Format valid", never claim that a company exists.
- Suggest likely fixes without silently applying them.
- Flag duplicates and listing/type contradictions.
- Remain responsive with 5,000 lines.

Do not write application code yet. Create `SPEC.md`, propose the folder structure, result types, screen states, mobile layout and at least 30 test cases. List ambiguities and wait for approval.

## Assistant response

Created the initial `SPEC.md` and proposed a modular architecture with pure parsing and validation functions in `src/core`, keeping React responsible only for presentation.

The specification covered:
- `CheckResultItem` and `BatchCheckResult` result models.
- CIN and LLPIN parsing and classification.
- Normalisation, exact-position diagnostics, warnings and duplicate handling.
- Empty, loading, valid, warning, invalid and large-batch screen states.
- Responsive desktop and mobile layouts.
- A test plan with more than 30 cases.

The reference-list review identified state-code questions, including missing `UT`, legacy/alternate spellings, company-type classifications and how to treat listing/type contradictions. These were raised for approval rather than silently assumed.
