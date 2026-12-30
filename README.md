# FileSure CIN & LLPIN Format Checker

**Live App:** [https://cin-llpin-format-checker.vercel.app/](https://cin-llpin-format-checker.vercel.app/)

A 100% client-side bulk CIN and LLPIN format checker built with Vite, React, and TypeScript. Pasted data never leaves your browser.

---

## Key Learnings

- **Spec-first & pure core:** Writing `SPEC.md` before coding and keeping all parsing, normalization, and CSV export in pure TypeScript (`src/core`) with 44 Vitest unit tests made edge cases easy to verify independently of the UI.
- **Domain accuracy matters:** Catching subtle details—such as `FLC` being *Financial Lease Company (Public)* rather than a foreign subsidiary, supporting both old/new state spellings (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`), flagging post-Feb 2026 RoC codes (`DC`, `MR`, `ME`, `UW`, `WR`) paired with pre-2026 years, and neutralising `=`, `+`, `-`, `@` in CSV exports—is what makes the tool trustworthy.
- **Scale & alignment details:** Keeping a textarea's line-number gutter aligned across blank lines, horizontal scrollbars, and 5,000+ lines required identical monospace metrics, `wrap="off"`, bottom-scroll padding, and virtualized result rendering.

---

## What CIN & LLPIN Are

- **CIN (21 characters):** `L17110MH1973PLC019786`
  - **Pos 1:** Listing status (`L` Listed / `U` Unlisted)
  - **Pos 2–6:** 5-digit NIC industry code
  - **Pos 7–8:** 2-letter State / RoC code
  - **Pos 9–12:** 4-digit incorporation year (`1850`–current year)
  - **Pos 13–15:** 3-letter company type (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`)
  - **Pos 16–21:** 6-digit RoC registration number
- **LLPIN (8 characters):** `AAA-1234`
  - 3 uppercase letters + hyphen (`-`) + 4 digits.
  - Encodes **no** state, year, or listing status.

---

## What the App Does

- **Messy paste support:** Splits on newlines, commas, semicolons, and tabs, strips surrounding quotes, trims outer spaces, uppercases, and skips blank lines while preserving source line numbers.
- **Exact error highlights:** Highlights the wrong characters inline inside invalid numbers and explains every failing position in plain English.
- **Non-destructive fixes:** Suggests safe repairs (`O`/`0` swaps, stray spaces, missing LLPIN hyphen) only when the fixed value passes validation, and updates only that entry in the input.
- **Warnings & duplicates:** Flags duplicate entries, `L` paired with private-class types (`PTC`, `OPC`, `FTC`, `GAT`, `ULT`), and new Feb 2026 RoC codes with pre-2026 years.
- **Review & export:** Filter by `All`, `Format valid`, `Warnings`, or `Invalid`, search by line or number, copy unique valid entries, or export all rows to a formula-safe CSV.
- **Responsive & fast:** Side-by-side linked panes on desktop (`>= 1024px`), stacked cards on mobile (`360px`), and debounced + virtualized rendering for 5,000+ lines.

---

## Who It Helps

- **Chartered Accountants (CAs)** & **Company Secretaries** auditing client master lists and filings.
- **Corporate Lawyers** reviewing incorporation documents and entity schedules.
- **Business Owners** quickly checking vendor or partner registration numbers.

---

## Advantages & Limitations

**Advantages**
- **Complete privacy:** Runs entirely in the browser with zero backend or external APIs.
- **Zero friction:** Opens instantly with no sign-in, interactive CIN/LLPIN breakdown cards, and a one-click sample batch.
- **Audit-safe:** Never silently mutates input and never implies MCA registration from format alone.

**Limitations**
- **Format validation only:** Checks structure and code tables, not whether a company or LLP exists or is active on MCA.
- **Conservative fix scope:** Only suggests `O`/`0`, stray space, and missing hyphen fixes; other typos (like `I`/`1`) are flagged for manual review.
- **Pre-2026 RoC warnings:** Post-Feb 2026 RoC codes with earlier years are marked *"please verify"* rather than rejected outright.

---

## Run Locally

```bash
npm install
npm run dev      # Start dev server
npm test         # Run 44 Vitest unit tests
npm run build    # Typecheck + production build
```
