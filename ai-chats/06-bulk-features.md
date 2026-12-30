## **06 — Bulk Features**

### **Prompt**

i want to make the bulk validation experience more useful than a basic input and output page, users should be able to filter results by format valid, warnings and invalid entries, search for a particular line or identifier, copy valid identifiers, export the complete results to csv and apply suggested corrections where appropriate, help me review the expected behaviour of these features and identify edge cases such as duplicate identifiers, blank lines, multiple errors in one input and very large pasted lists, make sure the original input and the corrected output are not confused

### **ChatGPT Answer**

Design this as a batch review workflow where users can paste a list, inspect results, narrow down problems, apply safe corrections, and export an auditable record **without ever silently overwriting the original input**.

**1. Result model & separation of original vs corrected values**
Keep `lineNumber`, `originalInput`, `normalizedInput`, `suggestedCorrection`, `correctedOutput`, `correctionStatus`, `errors`, `warnings`, and `duplicateOfLine` as separate fields so original and corrected values are never confused.

**2. Expected behaviour of bulk features**
- **Filter results:** Primary filters (`All`, `Valid`, `Warnings`, `Invalid`) plus duplicate awareness. A duplicate does not automatically become invalid, and a record with multiple errors appears once in `Invalid`.
- **Search:** Match across original input, normalized input, suggested correction, and line number, working together with active status filters and lightly debounced for large batches.
- **Copy valid identifiers:** Copy normalized identifiers one per line, preserving leading zeros, excluding invalid entries, and showing the copied count.
- **Export complete results to CSV:** Export all processed records regardless of active filter, keep columns explicit, and neutralise spreadsheet formula injection (`=`, `+`, `-`, `@`) without mutating stored input.
- **Suggested corrections:** Never auto-apply ambiguous fixes silently; preview proposed fixes, let the user explicitly apply them, and revalidate the fixed output.

**3. Edge cases to handle**
- **Duplicates:** Preserve all occurrences, mark subsequent ones as duplicates of the first line, and keep format status independent.
- **Blank lines & whitespace:** Skip blank lines while preserving original 1-based line numbers; preserve internal spaces for diagnostics/suggestions.
- **Multiple errors in one input:** Report every independently detectable error on the same record without stopping at the first error.
- **Very large pasted lists:** Keep 1,000–5,000+ entries responsive with debounced validation and virtualized/windowed result rendering instead of mounting thousands of DOM nodes at once.
