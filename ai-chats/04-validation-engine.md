## **04 — Validation Engine**

### **Prompt**

now i want to focus on the actual cin and llpin validation engine, help me think through the parsing and validation logic carefully, the application should handle lowercase inputs, leading and trailing spaces, duplicate entries, blank lines, malformed identifiers, unknown state codes and unsupported company type codes, it should provide exact explanations for invalid inputs instead of simply returning invalid, also make sure valid format and suspicious combinations are treated differently so that useful warnings do not incorrectly reject an otherwise structurally valid identifier

### **ChatGPT Answer**

Build the validation engine around one core principle: **an identifier can be structurally valid, semantically suspicious, or genuinely invalid — these must be three different outcomes.**

**1. Validation pipeline**
1. Raw input (preserve original text and 1-based line number)
2. Normalization (trim outer whitespace, uppercase, preserve internal spaces/punctuation)
3. Input classification (CIN, LLPIN, or UNKNOWN)
4. Parsing (extract components only when length allows)
5. Structural validation (length, character positions)
6. Semantic validation (state codes, year bounds, company types, reference data)
7. Warnings and batch-level duplicate detection
8. Structured result (`VALID`, `VALID_WITH_WARNINGS`, `INVALID`, `UNCLASSIFIED`)

**2. CIN parsing & validation**
Don't rely solely on a regex like `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$` — perform component-level checks so an invalid state code or unsupported company type gets a specific error message. Check:
- Listing status (`L` or `U`)
- Industry code (5 numeric digits)
- State code (explicit reference map, rejecting unknown codes like `ZZ`)
- Incorporation year (4 digits, not `0000`, not in the future)
- Company type (controlled dictionary; distinguish confirmed invalid vs missing from an incomplete dataset)
- Registration number (6 numeric digits, preserved as a string)

**3. LLPIN parsing & validation**
Keep independent of CIN. Validate 3 letters + hyphen + 4 digits (e.g., `AAA-1234`), rejecting `AA1234`, `AAAA1234`, `123AAAA`, `AAA12A4`, `AAA 1234`. Never extract state, year, or company type from an LLPIN.

**4. Errors vs warnings & duplicate detection**
- **Errors:** Incorrect length, invalid character position, invalid listing indicator, unknown state code, future year, invalid company type.
- **Warnings:** Incomplete reference data, unusual but structurally possible combinations (avoid inventing legal restrictions without a documented rule).
- **Duplicates:** Compare normalized identifiers at the batch level, preserve all occurrences with original line numbers, and reference the first matching line without overwriting format status.

**5. Standardised result types & test checklist**
Use structured `ValidationIssue` objects (`code`, `severity`, `field`, `message`, `actual`, `expected`) so messages are centralized rather than scattered in React components. Verify all 14 core cases (lowercase, outer spaces, blank lines, duplicates, malformed 21-char CIN, unknown state, unsupported company type, future year, leading zeros, hyphenated LLPIN, malformed LLPIN, independent batch processing, unknown identifier) before connecting React.
