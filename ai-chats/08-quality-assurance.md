## **08 — Quality Assurance**

### **Prompt**

i have now run my automated tests and all 44 tests are passing across 6 test files, and my production build using tsc and vite is also successful, however i do not want to assume that passing tests means the project is fully reliable, help me identify what could still go wrong in a real user session, especially with 100 or more pasted identifiers, incorrect classifications, csv formatting, mobile responsiveness, browser performance and misleading validation messages, give me a practical manual testing checklist and prioritise the issues that could seriously affect the accuracy or trustworthiness of the tool

### **ChatGPT Answer**

44 passing tests across 6 files and a clean TypeScript/Vite build prove the tested rules work, but manual QA in the production build is still needed to catch real-session issues.

**1. Prioritised risks**
1. **Validation accuracy (Critical):** Misclassification, wrong component positions, or accepting invalid identifiers via regex-only checks.
2. **Data integrity (Critical):** Original input overwritten, duplicates silently dropped, CSV columns misaligned, or line numbers shifted after blank lines.
3. **Trustworthiness (High):** Format-valid presented as MCA-verified, or warnings presented as hard errors.
4. **Performance (High):** UI freezing on 100–5,000+ records, laggy search/filters, or slow CSV export.
5. **Usability (Medium):** Mobile horizontal overflow, unreadable long tokens, or inaccessible controls.

**2. Practical manual testing checklist**
- **Classification & errors:** Test valid CIN, valid LLPIN, unrelated strings, multiple simultaneous errors, and confirm registry status never implies MCA existence.
- **100+ to 5,000-line batches:** Paste mixed realistic batches, switch filters (`Invalid` -> `Warnings`) while searching, verify summary counts match, and confirm line numbers stay aligned.
- **CSV export in Excel/Sheets:** Open exported CSVs containing leading zeros, commas, quotes, and formula-like inputs (`=1+1`, `+123456`, `@SUM(A1:A2)`) to verify columns stay intact and formulas do not execute.
- **Mobile & desktop viewports:** Check `360px`/`375px`, `768px`, `1024px`, and `1440px` for zero horizontal overflow, readable cards, and working copy/export actions.
- **Misleading copy audit:** Ensure the UI always says *"Format valid"* rather than *"Company verified"* or *"Company is active"*.
