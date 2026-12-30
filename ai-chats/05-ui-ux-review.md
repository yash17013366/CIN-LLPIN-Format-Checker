## **05 — UI and UX Review**

### **Prompt**

i want the interface to look like a real product that could be integrated into filesure tomorrow, the target users are chartered accountants, lawyers and business owners, i am looking for a professional minimal interface with a subtle lavender and white colour palette, clear typography, good spacing, responsive layouts and readable result cards, the main workflow should be bulk input on one side and detailed validation results on the other, think about first time usability, empty states, long input lists, mobile layouts and accessibility, review the design direction and point out anything that might make the product feel unfinished

### **ChatGPT Answer**

The direction is right: FileSure should feel like a calm, precise compliance utility rather than a student project or flashy dashboard. Use lavender as an accent on predominantly white/light-grey surfaces, and keep semantic status colours (green valid, amber warning, red invalid) distinct so errors are immediately recognisable without relying on colour alone.

**1. Main workspace layout**
- **Desktop:** Two-column split — Left Input panel (~40%) with multiline textarea, instructions, examples, and counts; Right Results panel (~60%) with summary statistics, filters, and detailed result cards, scrolling independently.
- **Mobile:** Vertical stack (header, input, summary, results list) with compact/expandable cards rather than squeezing two columns.

**2. Result cards & first-time usability**
- Display the identifier in monospace font, its line number, validation status, exact errors next to affected components, and separate warnings.
- Never let `Valid format` and `MCA verified` look like the same status.
- Include clear input guidance, a **"Load sample data"** action for first-time users, and distinct empty states for empty input vs empty filter results.

**3. Things that could make it feel unfinished**
- Excessive lavender backgrounds (keep surfaces white).
- Collapsing or hiding unclear error messages, or missing duplicate line references.
- Slow/laggy rendering on large batches without filters or search.
- Ambiguous verification wording (always state registry verification is not checked).
- Mobile horizontal overflow on long identifiers or filter bars.
- Decorative-only controls that don't actually work.

**4. Accessibility & finishing touches**
Use semantic headings, labelled inputs, keyboard navigation, visible focus rings, sufficient contrast, ~44px touch targets on mobile, and clean typography (`Inter`/`Geist` for UI and monospace for CINs/LLPINs). Keep the header compact and prioritize batch summary, filtering, search, CSV export, and persistent format-only disclaimers.
